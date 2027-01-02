
import json
import re

from django.contrib.auth.decorators import login_required
from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.contrib.auth.models import User
from django.db import transaction
from django.contrib.auth import logout
from django.core.validators import validate_email
from django.core.exceptions import ValidationError


def landing_page(request):
    return render(request, 'seller/pages/index.html')


@require_POST
def register_user(request):

    try:
        data = json.loads(request.body)

        name = data.get('name', '').strip()
        email = data.get('email', '').strip().lower()
        phone = data.get('phone', '').strip()
        password = data.get('password', '')
        role = data.get('role', '').strip().lower()

        # Validate required fields
        if not all([name, email, phone, password, role]):
            return JsonResponse({
                'success': False,
                'message': 'Please fill in all fields.'
            }, status=400)

        # Only customers and sellers can register publicly
        if role not in ['customer', 'seller']:
            return JsonResponse({
                'success': False,
                'message': 'Admin accounts cannot be registered publicly.'
            }, status=403)

        if not re.fullmatch(r'[0-9]{10}', phone):
            return JsonResponse({
                'success': False,
                'message': 'Please enter a valid 10-digit phone number.'
            }, status=400)

        if len(password) < 8:
            return JsonResponse({
                'success': False,
                'message': 'Password must contain at least 8 characters.'
            }, status=400)

        if User.objects.filter(email__iexact=email).exists():
            return JsonResponse({
                'success': False,
                'message': 'An account with this email already exists.'
            }, status=409)

        with transaction.atomic():

            user = User.objects.create_user(
                username=email,
                email=email,
                first_name=name,
                password=password
            )

            # The post_save signal has already created this profile.
            profile = user.profile
            profile.role = role
            profile.phone = phone
            profile.save()

                    # Automatically log in the newly registered user
        login(request, user, backend='django.contrib.auth.backends.ModelBackend')
        request.session.set_expiry(0)

        if role == 'customer':
            redirect_url = '/customer/pages/index.html'
        else:
            redirect_url = '/seller/pages/categoryselection.html'

        return JsonResponse({
            'success': True,
            'message': 'Your account has been created successfully!',
            'redirect_url': redirect_url
        })

    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid registration request.'
        }, status=400)

    except Exception:
        return JsonResponse({
            'success': False,
            'message': 'Something went wrong. Please try again.'
        }, status=500)


@require_POST
def login_user(request):

    try:
    
        data = json.loads(request.body)

        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        role = data.get('role', '').strip().lower()
        remember_me = data.get('remember_me', False)
        

        # Validate input
        if not email or not password or not role:
            return JsonResponse({
                'success': False,
                'message': 'Please enter all required details.'
            }, status=400)

        if role not in ['customer', 'seller', 'admin']:
            return JsonResponse({
                'success': False,
                'message': 'Invalid account type selected.'
            }, status=400)

       # Find user using email
        account = User.objects.filter(email__iexact=email).first()

        if account is None:
           return JsonResponse({
           'success': False,
           'message': 'Incorrect email or password.'
        }, status=401)

        # Authenticate using the actual username
        user = authenticate(
         request,
         username=account.username,
         password=password
        )

        if user is None:
            return JsonResponse({
            'success': False,
            'message': 'Incorrect email or password.'
         }, status=401)

        # Check user profile
        if not hasattr(user, 'profile'):
            return JsonResponse({
                'success': False,
                'message': 'Account profile not found.'
            }, status=403)

        profile = user.profile

        # Verify selected account type
        if profile.role != role:
            return JsonResponse({
                'success': False,
                'message': 'The selected account type does not match your account.'
            }, status=403)

        # Admin accounts must have staff or superuser permissions
        if role == 'admin':

            if not (user.is_staff or user.is_superuser):
                return JsonResponse({
                    'success': False,
                    'message': 'You are not authorised to access the admin portal.'
                }, status=403)

        # Login user
        login(request, user)

        if remember_me:
            request.session.set_expiry(1209600)  # 14 days
        else:
            request.session.set_expiry(0)  # Browser session only

        # Redirect according to account type
        if role == 'customer':
            redirect_url = '/customer/pages/index.html'

        elif role == 'seller':
            redirect_url = '/seller/pages/sellerdashboard.html'

        else:
            redirect_url = '/admin/pages/admin_dashboard.html'
        return JsonResponse({
            'success': True,
            'message': 'Login successful!',
            'redirect_url': redirect_url
        })

    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid login request.'
        }, status=400)

    except Exception:
        return JsonResponse({
            'success': False,
            'message': 'Something went wrong. Please try again.'
        }, status=500)

@login_required(login_url='/customer/pages/login.html')
def customer_home(request):
    if not hasattr(request.user, 'profile') or request.user.profile.role != 'customer':
        return redirect('/customer/pages/login.html')

    return render(request, 'customer/pages/index.html')
def customer_login_page(request):
    return render(request, 'customer/pages/login.html')
def seller_category_selection(request):
    return render(request, 'seller/pages/categoryselection.html')
def logout_user(request):
    logout(request)
    return redirect('/')

@login_required(login_url='/customer/pages/login.html')
def admin_manage_products(request):

    if not request.user.is_staff:
        return redirect('/customer/pages/login.html')

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'admin':
        return redirect('/customer/pages/login.html')

    return render(request, 'admin/pages/manage_products.html')
@login_required(login_url='/customer/pages/login.html')
def admin_dashboard(request):

    if not request.user.is_staff:
        return redirect('/customer/pages/login.html')

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'admin':
        return redirect('/customer/pages/login.html')

    return render(request, 'admin/pages/admin_dashboard.html')
