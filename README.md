# Team Project

This repository has been created to store your Team Project.

You may edit it as you like, but please do not remove the default topics or the project members list. These need to stay as currently defined in order for your lecturer to be able to find and mark your work.

sample json format for a single menu item:
[
  {
    "id": 1,
    "name": "Cheeseburger",
    "price": "12.50",
    "category": "Main",
    "image": "http://localhost:8000/media/burger.jpg",
    "allergens": ["Gluten", "Dairy"],
    "calories": 850,
    "is_vegetarian": false
  }
]

to run the backend run these commands
1) python manage.py migrate
2) python manage.py loaddata data.json
3) python manage.py createsuperuser