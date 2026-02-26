#!/usr/bin/env python3
"""
Energy Receipt Generator
Fetches data from Supabase and generates a receipt image
"""

import requests
import sys
from datetime import datetime
from PIL import Image, ImageDraw, ImageFont
import re

# Supabase config
SUPABASE_URL = "https://dxgfcxdlxuruvdyaulfj.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2ZjeGRseHVydXZkeWF1bGZqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NzU1NDQxOCwiZXhwIjoyMDgzMTMwNDE4fQ.-bvCKjT5jbPuMfDgyJ5AQ5FAwpNVjWD-SJXVeLRJatg"

HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json"
}


def fetch_energy(date: str):
    """Fetch energy entry for a date"""
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/energy?date=eq.{date}",
        headers=HEADERS
    )
    data = r.json()
    return data[0] if data else None


def fetch_intake(energy_id: int):
    """Fetch intake records for an energy entry"""
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/intake?energy_id=eq.{energy_id}",
        headers=HEADERS
    )
    return r.json()


def fetch_foods(food_ids: list):
    """Fetch food details"""
    if not food_ids:
        return []
    ids_str = ",".join(str(id) for id in food_ids)
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/foods?id=in.({ids_str})",
        headers=HEADERS
    )
    return r.json()


def fetch_workouts_dim():
    """Fetch workouts dimension table"""
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/workouts",
        headers=HEADERS
    )
    return {w['name'].lower(): w['calories_burned'] for w in r.json()}


def parse_workout_field(workout_str: str, workouts_dim: dict):
    """Parse workout field and extract calories"""
    if not workout_str:
        return []

    workouts = []
    parts = workout_str.split(';')

    for part in parts:
        part = part.strip()
        if not part:
            continue

        # Try to extract calories from text (e.g., "134 cal" or "~150 cal")
        cal_match = re.search(r'~?(\d+)\s*cal', part.lower())
        if cal_match:
            calories = int(cal_match.group(1))
            # Get workout name (before the calories info)
            name = re.split(r'\s*[-—]\s*\d+\s*min|\s*\(', part)[0].strip()
            if not name:
                name = part.split(',')[0].strip()
            workouts.append({'name': name, 'cal': calories})
        else:
            # Try fuzzy match against dim table
            part_lower = part.lower()
            matched = False
            for dim_name, dim_cal in workouts_dim.items():
                if dim_name in part_lower or part_lower in dim_name:
                    workouts.append({'name': part, 'cal': dim_cal})
                    matched = True
                    break
            if not matched:
                # Default estimate for walks
                if 'walk' in part_lower:
                    workouts.append({'name': part, 'cal': 150})

    return workouts


def format_sleep(time_str: str) -> str:
    """Convert HH:MM:SS to 12h format"""
    if not time_str:
        return ""
    try:
        if re.match(r'^\d{2}:\d{2}:\d{2}$', time_str):
            h, m, s = time_str.split(':')
            h = int(h)
            suffix = 'pm' if h >= 12 else 'am'
            h = h % 12 or 12
            return f"{h}:{m}{suffix}"
    except:
        pass
    return time_str


def generate_receipt_image(data: dict, output_path: str):
    """Generate receipt image"""
    width = 400
    height = 900
    bg_color = (255, 255, 255)
    text_color = (0, 0, 0)

    img = Image.new('RGB', (width, height), bg_color)
    draw = ImageDraw.Draw(img)

    try:
        font = ImageFont.truetype("/System/Library/Fonts/Menlo.ttc", 14)
        font_large = ImageFont.truetype("/System/Library/Fonts/Menlo.ttc", 22)
    except:
        font = ImageFont.load_default()
        font_large = font

    y = 20
    line_height = 18
    divider = "-" * 38

    def draw_centered(text, y_pos, f=font):
        bbox = draw.textbbox((0, 0), text, font=f)
        text_width = bbox[2] - bbox[0]
        x = (width - text_width) // 2
        draw.text((x, y_pos), text, fill=text_color, font=f)
        return y_pos + line_height + 4

    def draw_left(text, y_pos, f=font):
        draw.text((20, y_pos), text, fill=text_color, font=f)
        return y_pos + line_height

    def draw_left_right(left, right, y_pos, f=font):
        draw.text((20, y_pos), left, fill=text_color, font=f)
        bbox = draw.textbbox((0, 0), right, font=f)
        text_width = bbox[2] - bbox[0]
        draw.text((width - 20 - text_width, y_pos), right, fill=text_color, font=f)
        return y_pos + line_height

    # Header
    y = draw_centered("ENERGY RECEIPT", y, font_large)
    y = draw_centered("daily intake & expenditure", y)
    y += 10

    # Stats
    y = draw_left(f"DATE: {data['date']}", y)
    y = draw_left(f"NAME: {data['name']}", y)
    mood_str = ', '.join(data.get('mood', []))
    if mood_str:
        y = draw_left_right(f"READINESS: {data['readiness']}", mood_str, y)
    else:
        y = draw_left(f"READINESS: {data['readiness']}", y)
    y = draw_left(f"SLEEP: {data['sleep']}", y)
    y = draw_left(f"HRV: {data['hrv']}", y)
    y = draw_left(divider, y)

    # Food items
    for item in data['items']:
        name = item['name'][:28]  # Truncate long names
        y = draw_left_right(f"1x {name}", f"{item['cal']} kcal", y)
        y = draw_left(f"   PRO {item['p']}g | FAT {item['f']}g | CARB {item['c']}g", y)
        y += 4

    if data['items']:
        y = draw_left(divider, y)

    # Intake
    y = draw_left("INTAKE", y)
    y = draw_left_right("  Calories In:", f"{data['calories_in']} kcal", y)
    y += 8

    # Workout
    if data['workouts']:
        y = draw_left("WORKOUT", y)
        for w in data['workouts']:
            name = w['name'][:20]
            y = draw_left_right(f"  {name}:", f"{w['cal']} kcal", y)
        y = draw_left(divider, y)

    # Balance
    y = draw_left("BALANCE", y)
    y = draw_left_right("  Net:", f"{data['net']} kcal", y)
    y = draw_left_right("  Protein:", f"{data['total_protein']} g", y)
    y = draw_left_right("  Fat:", f"{data['total_fat']} g", y)
    y = draw_left_right("  Carbs:", f"{data['total_carbs']} g", y)
    y = draw_left_right("  Fiber:", f"{data['total_fiber']} g", y)
    y = draw_left(divider, y)

    # Footer
    y += 10
    y = draw_centered("END OF LOG.", y)

    # Crop to content
    img = img.crop((0, 0, width, y + 30))
    img.save(output_path)
    return output_path


def generate_receipt(date: str):
    """Main function to generate receipt for a date"""
    print(f"Fetching data for {date}...")

    # Fetch energy entry
    energy = fetch_energy(date)
    if not energy:
        print(f"No energy entry found for {date}")
        return None

    energy_id = energy['id']
    print(f"Found energy entry (id: {energy_id})")

    # Fetch intake and foods
    intake = fetch_intake(energy_id)
    food_ids = [i['food_id'] for i in intake]
    foods = fetch_foods(food_ids)
    foods_map = {f['id']: f for f in foods}

    # Build items list
    items = []
    total_cal = 0
    total_p = 0
    total_f = 0
    total_c = 0
    total_fiber = 0

    for i in intake:
        food = foods_map.get(i['food_id'])
        if food:
            qty = i.get('quantity', 1)
            items.append({
                'name': food['item'],
                'cal': int(food['calories'] * qty),
                'p': int(food['protein'] * qty),
                'f': int(food['fat'] * qty),
                'c': int(food['carbs'] * qty),
            })
            total_cal += int(food['calories'] * qty)
            total_p += int(food['protein'] * qty)
            total_f += int(food['fat'] * qty)
            total_c += int(food['carbs'] * qty)
            total_fiber += int(food.get('fiber', 0) * qty)

    print(f"Found {len(items)} food items")

    # Fetch workouts
    workouts_dim = fetch_workouts_dim()
    workouts = parse_workout_field(energy.get('workout', ''), workouts_dim)
    total_burn = sum(w['cal'] for w in workouts)

    print(f"Found {len(workouts)} workouts, total burn: {total_burn} kcal")

    # Format sleep
    sleep_start = format_sleep(energy.get('sleep_start', ''))
    sleep_end = format_sleep(energy.get('sleep_end', ''))
    sleep_str = f"{sleep_start} - {sleep_end}" if sleep_start and sleep_end else ""

    # Build data dict
    data = {
        'date': datetime.strptime(date, '%Y-%m-%d').strftime('%m/%d/%Y'),
        'name': 'Cassie',
        'readiness': energy.get('readiness', 0),
        'sleep': sleep_str,
        'hrv': energy.get('hrv', 0),
        'mood': energy.get('mood', []),
        'items': items,
        'calories_in': total_cal,
        'workouts': workouts,
        'net': total_cal - total_burn,
        'total_protein': total_p,
        'total_fat': total_f,
        'total_carbs': total_c,
        'total_fiber': total_fiber,
    }

    # Generate image
    output_path = f"/Users/cassiezhang/Documents/claude-code/energy-receipt/receipts/receipt_{date}.png"
    generate_receipt_image(data, output_path)
    print(f"\nReceipt saved to: {output_path}")
    return output_path


if __name__ == "__main__":
    if len(sys.argv) < 2:
        # Default to today
        date = datetime.now().strftime('%Y-%m-%d')
    else:
        date = sys.argv[1]

    generate_receipt(date)
