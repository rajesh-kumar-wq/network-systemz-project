from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('store', '0002_vendors'),
    ]

    operations = [
        migrations.AddField(
            model_name='product',
            name='image',
            field=models.TextField(blank=True),
        ),
    ]
