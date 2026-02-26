#!/usr/bin/env python3
"""
Energy Receipt Printer
Prints daily intake & expenditure receipt on Rongta 80mm thermal printer
"""

import usb.core
import usb.util
from datetime import datetime

# Rongta 80mm Thermal Printer USB IDs
VENDOR_ID = 0x0fe6
PRODUCT_ID = 0x811e

# ESC/POS Commands
ESC = b'\x1b'
GS = b'\x1d'

INIT = ESC + b'@'
ALIGN_LEFT = ESC + b'a\x00'
ALIGN_CENTER = ESC + b'a\x01'
TEXT_NORMAL = GS + b'!\x00'
TEXT_DOUBLE = GS + b'!\x11'
BOLD_ON = ESC + b'E\x01'
BOLD_OFF = ESC + b'E\x00'
FEED_LINES = lambda n: ESC + b'd' + bytes([n])
CUT_PAPER = GS + b'V\x00'

# Line spacing: ESC 3 n (set line spacing to n dots)
LINE_SPACING_30 = ESC + b'3' + bytes([30])  # 1B 33 1E

# Micro feed: ESC J n (feed n dots without line feed)
MICRO_FEED_16 = ESC + b'J' + bytes([16])  # 1B 4A 10

# Left margin: GS L nL nH (set left margin)
SET_LEFT_MARGIN = GS + b'L' + bytes([20, 0])  # 20 dots left margin

# Consistent indent for sub-items
INDENT = "  "  # 2 spaces


class ThermalPrinter:
    def __init__(self, vendor_id=VENDOR_ID, product_id=PRODUCT_ID):
        self.vendor_id = vendor_id
        self.product_id = product_id
        self.device = None
        self.endpoint = None
        self.width = 46  # Characters per line (accounting for margin)

    def connect(self):
        self.device = usb.core.find(idVendor=self.vendor_id, idProduct=self.product_id)
        if self.device is None:
            raise Exception("Printer not found!")

        if self.device.is_kernel_driver_active(0):
            try:
                self.device.detach_kernel_driver(0)
            except usb.core.USBError as e:
                print(f"Warning: Could not detach kernel driver: {e}")

        try:
            self.device.set_configuration()
        except usb.core.USBError:
            pass

        cfg = self.device.get_active_configuration()
        intf = cfg[(0, 0)]

        self.endpoint = usb.util.find_descriptor(
            intf,
            custom_match=lambda e: usb.util.endpoint_direction(e.bEndpointAddress) == usb.util.ENDPOINT_OUT
        )

        if self.endpoint is None:
            raise Exception("Could not find output endpoint")

        # Initialize printer with line spacing and margin
        self.write(INIT)
        self.write(SET_LEFT_MARGIN)
        self.write(LINE_SPACING_30)
        return True

    def write(self, data):
        if isinstance(data, str):
            data = data.encode('utf-8')
        self.endpoint.write(data)

    def text(self, content):
        self.write(content.encode('utf-8'))

    def newline(self, count=1):
        self.write(b'\n' * count)

    def micro_feed(self):
        """Feed 16 dots without newline"""
        self.write(MICRO_FEED_16)

    def center(self, text):
        self.write(ALIGN_CENTER)
        self.text(text)
        self.newline()
        self.write(ALIGN_LEFT)

    def left(self, text):
        self.text(text)
        self.newline()

    def left_right(self, left, right):
        """Print text with left and right alignment on same line"""
        space = self.width - len(left) - len(right)
        if space < 1:
            space = 1
        self.text(left + ' ' * space + right)
        self.newline()

    def divider(self):
        self.text('-' * self.width)
        self.newline()

    def bold_on(self):
        self.write(BOLD_ON)

    def bold_off(self):
        self.write(BOLD_OFF)

    def double_size(self):
        self.write(TEXT_DOUBLE)

    def normal_size(self):
        self.write(TEXT_NORMAL)

    def feed(self, lines=3):
        self.write(FEED_LINES(lines))

    def cut(self):
        self.feed(8)
        self.write(CUT_PAPER)

    def disconnect(self):
        if self.device:
            usb.util.dispose_resources(self.device)


def print_energy_receipt(data):
    printer = ThermalPrinter()

    try:
        printer.connect()
        print("Printer connected!")

        # === HEADER ===
        printer.newline(2)
        printer.double_size()
        printer.bold_on()
        printer.center("ENERGY RECEIPT")
        printer.normal_size()
        printer.bold_off()
        printer.center("daily intake & expenditure")
        printer.newline()

        # === DATE / NAME / OURA STATS / MOOD ===
        import random
        mood_str = ', '.join(data.get('mood', []))
        mood_line = random.randint(0, 4)

        lines = [
            f"DATE: {data['date']}",
            f"NAME: {data['name']}",
            f"READINESS: {data['readiness']}",
            f"SLEEP: {data['sleep']}",
            f"HRV: {data['hrv']}"
        ]

        for i, line in enumerate(lines):
            if i == mood_line and mood_str:
                printer.left_right(line, mood_str)
            else:
                printer.left(line)

        printer.divider()

        # === FOOD ITEMS ===
        items = data['items']
        for i, item in enumerate(items):
            # Line 1: Nx name, calories right-aligned
            item_line = f"{item['qty']} {item['name']}"
            cal_str = f"{item['cal']} kcal"
            printer.left_right(item_line, cal_str)

            # Line 2: macros indented with pipe separators
            macros = f"   PRO {item['p']}g | FAT {item['f']}g | CARB {item['c']}g"
            printer.left(macros)

            # Micro feed between items, but NOT after the last one
            if i < len(items) - 1:
                printer.micro_feed()

        printer.divider()

        # === INTAKE ===
        printer.bold_on()
        printer.left("INTAKE")
        printer.bold_off()
        printer.left_right(f"{INDENT}Calories In:", f"{data['calories_in']} kcal")
        printer.newline()

        # === WORKOUT ===
        printer.bold_on()
        printer.left("WORKOUT")
        printer.bold_off()
        for activity in data.get('activities', []):
            printer.left_right(f"{INDENT}{activity['name']}:", f"{activity['cal']} kcal")

        printer.divider()

        # === BALANCE ===
        printer.bold_on()
        printer.left("BALANCE")
        printer.bold_off()
        printer.left_right(f"{INDENT}Net:", f"{data['net']} kcal")
        printer.left_right(f"{INDENT}Protein:", f"{data['total_protein']} g  ")
        printer.left_right(f"{INDENT}Fat:", f"{data['total_fat']} g  ")
        printer.left_right(f"{INDENT}Carbs:", f"{data['total_carbs']} g  ")
        printer.left_right(f"{INDENT}Fiber:", f"{data['total_fiber']} g  ")

        printer.divider()

        # === FOOTER ===
        printer.newline()
        printer.center("END OF LOG.")
        printer.newline(2)

        printer.cut()

        print("\nReceipt printed successfully!")

    except Exception as e:
        print(f"\nError: {e}")
        raise

    finally:
        printer.disconnect()


def parse_args():
    import argparse
    parser = argparse.ArgumentParser(description='Print energy receipt')
    parser.add_argument('--name', default='Cassie', help='Name on receipt')
    parser.add_argument('--date', default=datetime.now().strftime('%m/%d/%Y'), help='Date (MM/DD/YYYY)')
    parser.add_argument('--readiness', type=int, default=0, help='Oura readiness score')
    parser.add_argument('--sleep', default='', help='Sleep time range (e.g. 11:16pm — 8:50am)')
    parser.add_argument('--hrv', type=int, default=0, help='HRV value')
    parser.add_argument('--mood', nargs='+', default=[], help='Mood tags')
    parser.add_argument('--items', nargs='+', help='Items in format "name,cal,protein,fat,carbs"')
    parser.add_argument('--activities', nargs='+', help='Activities in format "name,cal"')
    parser.add_argument('--fiber', type=int, default=0, help='Total fiber in grams')
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()

    # Parse items
    items = []
    total_cal = 0
    total_p = 0
    total_f = 0
    total_c = 0

    if args.items:
        for item_str in args.items:
            parts = item_str.split(',')
            name = parts[0]
            cal = int(parts[1])
            p = int(parts[2])
            f = int(parts[3])
            c = int(parts[4])

            # Extract quantity from name (e.g., "2x LesserEvil" -> "2x", "LesserEvil")
            if name[0].isdigit() and 'x' in name[:3]:
                qty_end = name.index('x') + 1
                qty = name[:qty_end]
                name = name[qty_end:].strip()
            else:
                qty = "1x"

            items.append({'qty': qty, 'name': name, 'cal': cal, 'p': p, 'f': f, 'c': c})
            total_cal += cal
            total_p += p
            total_f += f
            total_c += c

    # Parse activities
    activities = []
    total_activity_burn = 0
    if args.activities:
        for act_str in args.activities:
            parts = act_str.split(',')
            activities.append({'name': parts[0], 'cal': int(parts[1])})
            total_activity_burn += int(parts[1])

    # Calculate net (intake - activity burn, no base burn)
    net = total_cal - total_activity_burn

    data = {
        'date': args.date,
        'name': args.name,
        'readiness': args.readiness,
        'sleep': args.sleep,
        'hrv': args.hrv,
        'mood': args.mood,
        'net': net,
        'items': items,
        'calories_in': total_cal,
        'activities': activities,
        'total_protein': total_p,
        'total_fat': total_f,
        'total_carbs': total_c,
        'total_fiber': args.fiber
    }

    print("=" * 48)
    print("ENERGY RECEIPT PRINTER")
    print("=" * 48)
    print("\nPrinting receipt...")

    print_energy_receipt(data)
