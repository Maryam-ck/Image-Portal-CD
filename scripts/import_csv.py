import csv
import json

# <Thinking>
# This script is a template for the user to process their 8k row CSV.
# It maps the specific columns provided in the prompt to the application's data structure.
# </Thinking>

def process_csv(file_path):
    products = []
    with open(file_path, mode='r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        for row in reader:
            product = {
                "suppCode": row.get("Supp. Code", ""),
                "codeCM": row.get("Code (CM)", ""),
                "name": row.get("Name / Description", ""),
                "category": row.get("Category", ""),
                "subcategory": row.get("Subcategory", ""),
                "barcode": row.get("Unit Barcode", ""),
                "price": row.get("RRP (inc. VAT)", ""),
                # Logic for images: If images are named after the Code (CM), we can auto-link them
                "image": f"https://your-r2-bucket.pub/images/{row.get('Code (CM)')}.jpg"
            }
            products.append(product)
    
    # Save to a JSON for easy insertion into Supabase or use as a local static file
    with open('products_data.json', 'w') as out:
        json.dump(products, out, indent=2)
    
    print(f"Processed {len(products)} products.")

# process_csv('your_catalogue.csv')
