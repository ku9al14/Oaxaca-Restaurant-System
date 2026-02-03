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

|======================== API Endpoints ========================|
|----------------------------- GET -----------------------------|
|- /api/categories/            : List all categories            |
|- /api/categories/{id}/       : List category with specific id |
|                                                               |
|- /api/allergens/             : List all allergens             |
|- /api/allergens/{id}/        : List allergen with specific id |
|                                                               |
|- /api/menu-items/            : List all menu items            |
|- /api/menu-items/{id}/       : List menu item with specific id|
|                                                               |
|- /api/orders/                : List all orders                |
|- /api/orders/{id}/           : List order with specific id    |
|                                                               |
|- /api/users/                 : List all users                 |
|- /api/users/{id}/            : List user with specific id     |
|- /api/users/?search={name}   : List users by name             |
|- /api/users/?role={role}     : List users by role             |
|- /api/users/me/              : List self user                 |
|                                                               |
|---------------------------- POST  ----------------------------|
|- /api/categories/            : Add new category               |
|- /api/allergens/             : Add new allergens              |
|- /api/menu-items/            : Add new menu item              |
|- /api/orders/                : Add new order                  |
|                                                               |
|- /api/users/                 : Add new user                   |
|- /api/users/change_password/ : Change current password        |
|                                                               |
|----------------------------- PUT -----------------------------|
|- /api/categories/{id}/       : Update category                |
|- /api/allergens/{id}/        : Update allergens               |
|- /api/menu-items/{id}/       : Update menu item               |
|- /api/orders/{id}/           : Update order                   |
|                                                               |
|- /api/users/{id}/            : Update user                    |
|                                                               |
|--------------------------- DELETE  ---------------------------|
|- /api/categories/{id}/       : Delete category                |
|- /api/allergens/{id}/        : Delete allergens               |
|- /api/menu-items/{id}/       : Delete menu item               |
|- /api/orders/{id}/           : Delete order                   |
|                                                               |
|- /api/users/{id}/            : Delete user                    |
|                                                               |
|===============================================================|