from django.db import migrations
from django.contrib.auth.hashers import make_password

def seed_waiters_and_zones(apps, schema_editor):
    User = apps.get_model('base', 'User')
    Table = apps.get_model('base', 'Table')

    # Hash the default password once securely
    hashed_password = make_password('waiterpassword')

    waiters = []
    # Create the 3 waiters if they don't exist
    for i in range(1, 4):
        username = f'waiter{i}'
        waiter, created = User.objects.get_or_create(
            username=username,
            defaults={
                'role': 'foh',
                'is_staff': True,
                'is_active': True,
                'password': hashed_password,
                'first_name': f'Waiter {i}',
                'email': f'waiter{i}@grupo34.com',
                'email_verified': True
            }
        )
        waiters.append(waiter)

    # Make sure we have the 15 tables to assign to (from previous migration)
    # Assign: 
    # waiter1 -> 1-5
    # waiter2 -> 6-10
    # waiter3 -> 11-15
    for table_num in range(1, 16):
        try:
            table = Table.objects.get(number=table_num)
            if 1 <= table_num <= 5:
                table.waiter_id = waiters[0].id
            elif 6 <= table_num <= 10:
                table.waiter_id = waiters[1].id
            elif 11 <= table_num <= 15:
                table.waiter_id = waiters[2].id
            table.save()
        except Table.DoesNotExist:
            pass # Skip if tables somehow weren't created yet


class Migration(migrations.Migration):

    dependencies = [
        ('base', '0007_auto_20260303_2303'),
    ]

    operations = [
        migrations.RunPython(seed_waiters_and_zones),
    ]
