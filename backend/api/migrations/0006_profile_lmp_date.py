from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0005_remove_profile_lmp_date'),
    ]

    operations = [
        migrations.AddField(
            model_name='profile',
            name='lmp_date',
            field=models.DateField(
                null=True,
                blank=True,
                help_text='Last menstrual period (pregnancy start date)'
            ),
        ),
    ]
