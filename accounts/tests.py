from django.test import TestCase
from django.contrib.auth.models import User
from .models import UserProfile


class UserProfileTests(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username='testcustomer',
            email='testcustomer@example.com',
            password='Test@12345'
        )

        self.profile = self.user.profile

    def test_customer_profile_creation(self):
        self.profile.role = 'customer'
        self.profile.save()

        self.assertEqual(self.profile.role, 'customer')

    def test_seller_profile_creation(self):
        self.profile.role = 'seller'
        self.profile.save()

        self.assertEqual(self.profile.role, 'seller')

    def test_admin_profile_creation(self):
        self.profile.role = 'admin'
        self.profile.save()

        self.assertEqual(self.profile.role, 'admin')

    def test_default_seller_status(self):
        self.profile.role = 'seller'
        self.profile.save()

        self.assertEqual(self.profile.seller_status, 'pending')

    def test_profile_string_representation(self):
        self.profile.role = 'customer'
        self.profile.save()

        self.assertEqual(
            str(self.profile),
            'testcustomer - customer'
        )