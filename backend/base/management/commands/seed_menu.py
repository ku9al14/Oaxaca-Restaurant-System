from django.core.management.base import BaseCommand
from base.models import MenuItem, Category, Ingredient, Allergen

class Command(BaseCommand):
    help = 'Seeds Mexican Restaurant Menu with M2M Ingredients'

    def handle(self, *args, **kwargs):
        self.stdout.write("Planting the agave... (Seeding started)")

        # 1. CORE INGREDIENTS POOL
        # Name, Extra Price
        ing_data = [
            ("Guacamole", 2.50), ("Sour Cream", 1.00), ("Chorizo", 3.00),
            ("Cheese", 1.50), ("Salsa Roja", 0.00), ("Salsa Verde", 0.00),
            ("Cilantro", 0.00), ("Onions", 0.00), ("Pineapple", 0.00),
            ("Poblano Peppers", 0.00), ("Jalapenos", 0.50), ("Rice", 0.00),
            ("Refried Beans", 0.00), ("Beef Skirt Steak", 4.00)
        ]
        
        ingredients = {}
        for name, price in ing_data:
            ing, _ = Ingredient.objects.get_or_create(name=name, defaults={'extra_price': price})
            ingredients[name] = ing

        # 2. CATEGORIES (Matching your JSON)
        tacos_cat, _ = Category.objects.get_or_create(name="Tacos")
        burritos_cat, _ = Category.objects.get_or_create(name="Burritos")
        mains_cat, _ = Category.objects.get_or_create(name="Mains")

        # 3. MAPPING INGREDIENTS TO YOUR ITEMS
        
        # --- Al Pastor Taco ---
        al_pastor, _ = MenuItem.objects.get_or_create(
            name="Al Pastor Taco",
            defaults={'price': 3.50, 'category': tacos_cat, 'calories': 500}
        )
        al_pastor.base_ingredients.set([
            ingredients["Pineapple"], 
            ingredients["Cilantro"], 
            ingredients["Onions"]
        ])

        # --- The Code Breaker (Burrito) ---
        code_breaker, _ = MenuItem.objects.get_or_create(
            name="The Code Breaker",
            defaults={'price': 16.50, 'category': burritos_cat, 'calories': 1200}
        )
        code_breaker.base_ingredients.set([
            ingredients["Guacamole"],
            ingredients["Sour Cream"],
            ingredients["Cheese"],
            ingredients["Salsa Roja"]
        ])

        # --- Carne Asada Platter ---
        carne_asada, _ = MenuItem.objects.get_or_create(
            name="Carne Asada Platter",
            defaults={'price': 24.00, 'category': mains_cat, 'calories': 900}
        )
        carne_asada.base_ingredients.set([
            ingredients["Rice"],
            ingredients["Refried Beans"],
            ingredients["Beef Skirt Steak"]
        ])

        self.stdout.write(self.style.SUCCESS('¡Éxito! Mexican Menu is live with full customizations.'))