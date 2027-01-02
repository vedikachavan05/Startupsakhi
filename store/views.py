
import json
import uuid
from decimal import Decimal, InvalidOperation
from accounts.models import UserProfile
from django.contrib.auth.models import User
from django.db import transaction
from django.http import JsonResponse
from django.contrib.auth.decorators import login_required, user_passes_test
from django.views.decorators.http import require_GET, require_POST
from django.views.decorators.csrf import ensure_csrf_cookie
from django.shortcuts import get_object_or_404
from django.http import Http404
from django.db.models import Sum
from django.db.models.functions import TruncMonth
from datetime import timedelta
from django.utils import timezone
from django.db.models import Sum, Count
from django.db.models.functions import TruncDate, TruncWeek
from django.utils import timezone
from .models import CartItem
from .models import AdminSettings
from django.contrib.auth import update_session_auth_hash
from .models import (
    Category,
    Subcategory,
    Product,
    ProductImage,
    SellerProfile,
    BusinessProfile,
    SellerCompliance,
    Order,
    OrderItem,
    SellerSettings,
    SellerNotification,
    CustomerAddress,
    CartItem,
    WishlistItem,
    Review,
    Complaint,
)

# =====================================
# ADMIN ACCESS CHECK
# =====================================

def is_admin(user):
    return (
        user.is_authenticated
        and user.is_staff
        and hasattr(user, 'profile')
        and user.profile.role == 'admin'
    )


# =====================================
# GET ALL PRODUCTS
# =====================================

@login_required(login_url='/customer/pages/login.html')
@user_passes_test(is_admin, login_url='/customer/pages/login.html')
@ensure_csrf_cookie
@require_GET
def admin_products(request):

    products = Product.objects.select_related(
        'seller',
        'subcategory',
        'subcategory__category'
    ).prefetch_related('images').order_by('-created_at')

    product_list = []

    for product in products:
        product_list.append({
            'id': product.id,
            'name': product.name,
            'seller': product.seller.first_name or product.seller.username,
            'category': product.subcategory.category.name,
            'subcategory': product.subcategory.name,
            'price': str(product.selling_price),
            'stock': product.stock_quantity,
            'description': product.description,
            'status': product.status,
            'date': product.created_at.strftime('%d %b %Y'),
        })

    return JsonResponse({
        'success': True,
        'products': product_list,
        'statistics': {
            'total': len(product_list),
            'pending': sum(p['status'] == 'pending' for p in product_list),
            'approved': sum(p['status'] == 'approved' for p in product_list),
            'rejected': sum(p['status'] == 'rejected' for p in product_list),
        }
    })


# =====================================
# UPDATE PRODUCT STATUS
# =====================================

@login_required(login_url='/customer/pages/login.html')
@user_passes_test(is_admin, login_url='/customer/pages/login.html')
@require_POST
def update_product_status(request, product_id):

    try:
        data = json.loads(request.body)
        status = data.get('status', '').strip().lower()

        if status not in ['approved', 'rejected']:
            return JsonResponse({
                'success': False,
                'message': 'Invalid product status.'
            }, status=400)

        product = get_object_or_404(Product, id=product_id)

        if product.status != 'pending':
            return JsonResponse({
                'success': False,
                'message': 'Only pending products can be reviewed.'
            }, status=400)

        product.status = status
        product.save(update_fields=['status', 'updated_at'])

        return JsonResponse({
            'success': True,
            'message': f'Product {status} successfully.'
        })

    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid request.'
        }, status=400)


# =====================================
# DELETE PRODUCT
# =====================================

@login_required(login_url='/customer/pages/login.html')
@user_passes_test(is_admin, login_url='/customer/pages/login.html')
@require_POST
def delete_product(request, product_id):

    product = get_object_or_404(Product, id=product_id)
    product.delete()

    return JsonResponse({
        'success': True,
        'message': 'Product removed successfully.'
    })


# =====================================
# SELLER ADD PRODUCT
# =====================================

@login_required(login_url='/customer/pages/login.html')
@require_POST
def seller_add_product(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'seller'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Only sellers can add products.'
        }, status=403)

    try:
        name = request.POST.get('productName', '').strip()
        description = request.POST.get('description', '').strip()
        category_name = request.POST.get('category', '').strip()
        subcategory_name = request.POST.get('subcategory', '').strip()

        selling_price = request.POST.get('sellingPrice', '').strip()
        original_price = request.POST.get('originalPrice', '').strip()
        stock_quantity = request.POST.get('stockQuantity', '0').strip()

        sku = request.POST.get('sku', '').strip()
        material = request.POST.get('material', '').strip()
        weight = request.POST.get('weight', '').strip()
        dimensions = request.POST.get('dimensions', '').strip()
        tags = request.POST.get('tags', '').strip()

        status = request.POST.get('status', 'pending').strip().lower()

        images = request.FILES.getlist('productImages')

        if not all([
            name,
            description,
            category_name,
            subcategory_name,
            selling_price
        ]):
            return JsonResponse({
                'success': False,
                'message': 'Please fill in all required product details.'
            }, status=400)

        if status not in ['draft', 'pending']:
            return JsonResponse({
                'success': False,
                'message': 'Invalid product status.'
            }, status=400)

        if len(images) > 5:
            return JsonResponse({
                'success': False,
                'message': 'Maximum 5 product images are allowed.'
            }, status=400)

        for image in images:
            if image.size > 5 * 1024 * 1024:
                return JsonResponse({
                    'success': False,
                    'message': f'{image.name} exceeds the 5 MB limit.'
                }, status=400)

        category, _ = Category.objects.get_or_create(
            name=category_name
        )

        subcategory, _ = Subcategory.objects.get_or_create(
            category=category,
            name=subcategory_name
        )

        try:
            selling_price = Decimal(selling_price)
            original_price = (
                Decimal(original_price) if original_price else None
            )
            stock_quantity = int(stock_quantity)

        except (InvalidOperation, ValueError):
            return JsonResponse({
                'success': False,
                'message': 'Please enter valid price and stock values.'
            }, status=400)

        if selling_price <= 0 or stock_quantity < 0:
            return JsonResponse({
                'success': False,
                'message': 'Price must be positive and stock cannot be negative.'
            }, status=400)

        if original_price is not None and original_price < 0:
            return JsonResponse({
                'success': False,
                'message': 'Original price cannot be negative.'
            }, status=400)

        if sku and Product.objects.filter(sku=sku).exists():
            return JsonResponse({
                'success': False,
                'message': 'This SKU already exists.'
            }, status=400)

        with transaction.atomic():

            product = Product.objects.create(
                seller=request.user,
                subcategory=subcategory,
                name=name,
                description=description,
                selling_price=selling_price,
                original_price=original_price,
                stock_quantity=stock_quantity,
                sku=sku or None,
                material=material,
                weight=weight,
                dimensions=dimensions,
                tags=tags,
                status=status
            )

            for image in images:
                ProductImage.objects.create(
                    product=product,
                    image=image
                )

        return JsonResponse({
            'success': True,
            'message': (
                'Product saved as draft!'
                if status == 'draft'
                else 'Product submitted for admin approval!'
            ),
            'product_id': product.id
        })

    except Exception as error:
        print('Seller product save error:', error)

        return JsonResponse({
            'success': False,
            'message': 'Unable to save product. Please try again.'
        }, status=500)
@login_required
@require_GET
def seller_products_list(request):

    # Only sellers can access this API
    if not hasattr(request.user, 'profile') or request.user.profile.role != 'seller':
        return JsonResponse({
            'success': False,
            'message': 'Access denied'
        }, status=403)

    try:
        products = (
            Product.objects
            .filter(seller=request.user)
            .select_related(
                'subcategory',
                'subcategory__category'
            )
            .prefetch_related('images')
            .order_by('-created_at')
        )

        product_list = []

        for product in products:

            images = []

            for product_image in product.images.all():
                if product_image.image:
                    images.append(
                        request.build_absolute_uri(
                            product_image.image.url
                        )
                    )

            product_list.append({
                'id': product.id,
                'name': product.name,
                'description': product.description,
                'selling_price': str(product.selling_price),
                'original_price': (
                    str(product.original_price)
                    if product.original_price else None
                ),
                'stock_quantity': product.stock_quantity,
                'category': product.subcategory.category.name,
                'subcategory': product.subcategory.name,
                'status': product.status,
                'images': images,
                'created_at': product.created_at.strftime('%d %b %Y')
            })

        return JsonResponse({
            'success': True,
            'products': product_list
        })

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)

# =====================================
# SELLER PRODUCT CSRF
# =====================================

@ensure_csrf_cookie
@require_GET
def seller_product_csrf(request):
    return JsonResponse({'success': True})


# =====================================
# CREATE / UPDATE SELLER PUBLIC PROFILE
# =====================================

@login_required(login_url='/customer/pages/login.html')
@require_POST
def save_seller_profile(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'seller'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Only registered sellers can create a seller profile.'
        }, status=403)

    try:
        data = json.loads(request.body)

        full_name = data.get('fullName', '').strip()
        public_email = data.get('email', '').strip()
        public_phone = data.get('phone', '').strip()

        if not full_name or not public_email or not public_phone:
            return JsonResponse({
                'success': False,
                'message': 'All fields are required.'
            }, status=400)

        from django.core.validators import validate_email
        from django.core.exceptions import ValidationError

        try:
            validate_email(public_email)
        except ValidationError:
            return JsonResponse({
                'success': False,
                'message': 'Please enter a valid public email address.'
            }, status=400)

        if not public_phone.isdigit() or len(public_phone) != 10:
            return JsonResponse({
                'success': False,
                'message': 'Enter a valid 10-digit phone number.'
            }, status=400)

        profile, created = SellerProfile.objects.update_or_create(
            user=request.user,
            defaults={
                'full_name': full_name,
                'public_email': public_email,
                'public_phone': public_phone
            }
        )

        return JsonResponse({
            'success': True,
            'message': 'Seller public profile saved successfully!',
            'profile_id': profile.id
        })

    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as error:
        print('Seller profile error:', error)

        return JsonResponse({
            'success': False,
            'message': 'Unable to save seller profile.'
        }, status=500)


# =====================================
# CREATE / UPDATE BUSINESS PROFILE
# =====================================

@login_required(login_url='/customer/pages/login.html')
@require_POST
def save_business_profile(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'seller'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Only sellers can save business details.'
        }, status=403)

    try:
        is_my_store = request.POST.get('formType') == 'my_store'

        profile, created = BusinessProfile.objects.get_or_create(
            user=request.user,
            defaults={'business_name': 'My Store'}
        )

        # =====================================
        # BUSINESS INFORMATION PAGE
        # =====================================

        if not is_my_store:

            business_name = request.POST.get('businessName', '').strip()
            business_phone = request.POST.get('businessPhone', '').strip()
            business_description = request.POST.get('businessDescription', '').strip()
            business_address = request.POST.get('businessAddress', '').strip()

            if not all([
                business_name,
                business_phone,
                business_description,
                business_address
            ]):
                return JsonResponse({
                    'success': False,
                    'message': 'Please fill in all required fields.'
                }, status=400)

            if (
                not business_phone.isdigit()
                or len(business_phone) != 10
                or business_phone[0] not in '6789'
            ):
                return JsonResponse({
                    'success': False,
                    'message': 'Enter a valid 10-digit Indian mobile number.'
                }, status=400)

            if len(business_description) > 300:
                return JsonResponse({
                    'success': False,
                    'message': 'Description cannot exceed 300 characters.'
                }, status=400)

            profile.business_name = business_name
            profile.business_phone = business_phone
            profile.business_description = business_description
            profile.business_address = business_address

            logo = request.FILES.get('businessLogo')

            if logo:
                if logo.content_type not in ['image/png', 'image/jpeg']:
                    return JsonResponse({
                        'success': False,
                        'message': 'Only PNG and JPG logos are allowed.'
                    }, status=400)

                if logo.size > 2 * 1024 * 1024:
                    return JsonResponse({
                        'success': False,
                        'message': 'Logo must be smaller than 2MB.'
                    }, status=400)

                if profile.business_logo:
                    profile.business_logo.delete(save=False)

                profile.business_logo = logo

            elif request.POST.get('removeLogo') == 'true':
                if profile.business_logo:
                    profile.business_logo.delete(save=False)
                profile.business_logo = None

        # =====================================
        # MY STORE PAGE — PARTIAL UPDATES
        # =====================================

        else:

            field_mapping = {
                'storeName': 'business_name',
                'storeCategory': 'business_category',
                'storeDescription': 'business_description',
                'sellerEmail': 'business_email',
                'sellerPhone': 'business_phone',
                'businessAddress': 'business_address',
                'businessCity': 'business_city',
                'businessState': 'business_state',
                'businessPincode': 'business_pincode',
                'businessCountry': 'business_country',
                'instagramLink': 'instagram_link',
                'facebookLink': 'facebook_link',
                'websiteLink': 'website_link',
                'youtubeLink': 'youtube_link',
                'shippingPolicy': 'shipping_policy',
                'returnPolicy': 'return_policy',
                'cancellationPolicy': 'cancellation_policy',
            }

            # Update only fields actually submitted.
            # Other saved sections remain unchanged.
            for post_key, model_field in field_mapping.items():

                if post_key in request.POST:

                    value = request.POST.get(post_key, '').strip()

                    if post_key == 'businessCountry' and not value:
                        value = 'India'

                    setattr(profile, model_field, value)

            # Validate store information when submitted
            if any(
                key in request.POST
                for key in ['storeName', 'storeCategory', 'storeDescription']
            ):

                if not all([
                    profile.business_name,
                    profile.business_category,
                    profile.business_description
                ]):
                    return JsonResponse({
                        'success': False,
                        'message': 'Please complete all required store information.'
                    }, status=400)

                if len(profile.business_description) > 1000:
                    return JsonResponse({
                        'success': False,
                        'message': 'Store description cannot exceed 1000 characters.'
                    }, status=400)

            # =====================================
            # STORE LOGO AND COVER
            # =====================================

            allowed_types = [
                'image/png',
                'image/jpeg',
                'image/webp'
            ]

            logo = request.FILES.get('storeLogo')
            cover = request.FILES.get('storeCover')

            for uploaded_file in [logo, cover]:

                if uploaded_file:

                    if uploaded_file.content_type not in allowed_types:
                        return JsonResponse({
                            'success': False,
                            'message': 'Only JPG, PNG and WEBP images are allowed.'
                        }, status=400)

                    if uploaded_file.size > 5 * 1024 * 1024:
                        return JsonResponse({
                            'success': False,
                            'message': 'Each image must be 5 MB or smaller.'
                        }, status=400)

            if logo:
                if profile.business_logo:
                    profile.business_logo.delete(save=False)
                profile.business_logo = logo

            elif request.POST.get('removeLogo') == 'true':
                if profile.business_logo:
                    profile.business_logo.delete(save=False)
                profile.business_logo = None

            if cover:
                if profile.business_cover:
                    profile.business_cover.delete(save=False)
                profile.business_cover = cover

            elif request.POST.get('removeCover') == 'true':
                if profile.business_cover:
                    profile.business_cover.delete(save=False)
                profile.business_cover = None

        profile.save()

        return JsonResponse({
            'success': True,
            'message': (
                'Store information saved successfully!'
                if is_my_store
                else 'Business information saved successfully!'
            )
        })

    except Exception as error:

        print('Business profile save error:', error)

        return JsonResponse({
            'success': False,
            'message': 'Unable to save business information.'
        }, status=500)

# =====================================
# GET BUSINESS PROFILE
# =====================================

@login_required(login_url='/customer/pages/login.html')
@ensure_csrf_cookie
@require_GET

# =====================================
# GET SELLER AND BUSINESS PROFILE
# =====================================

@login_required(login_url='/customer/pages/login.html')
@ensure_csrf_cookie
@require_GET
@login_required(login_url='/customer/pages/login.html')
def get_business_profile(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'seller'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Only sellers can access this information.'
        }, status=403)

    try:

        business = BusinessProfile.objects.filter(
            user=request.user
        ).first()

        seller = SellerProfile.objects.filter(
            user=request.user
        ).first()

        seller_name = (
            seller.full_name
            if seller and seller.full_name
            else request.user.get_full_name() or request.user.username
        )

        return JsonResponse({
            'success': True,
            'profile': {
                # Existing Business Info fields
                'seller_name': seller_name,
                'business_name': business.business_name if business else '',
                'business_phone': business.business_phone if business else '',
                'business_description': business.business_description if business else '',
                'business_address': business.business_address if business else '',
                'business_logo': business.business_logo.url if business and business.business_logo else '',

                # My Store — Store Information
                'business_category': business.business_category if business else '',
                'business_email': business.business_email if business else '',

                # My Store — Address
                'business_city': business.business_city if business else '',
                'business_state': business.business_state if business else '',
                'business_pincode': business.business_pincode if business else '',
                'business_country': business.business_country if business else 'India',

                # My Store — Branding
                'business_cover': business.business_cover.url if business and business.business_cover else '',

                # My Store — Social Media
                'instagram_link': business.instagram_link if business else '',
                'facebook_link': business.facebook_link if business else '',
                'website_link': business.website_link if business else '',
                'youtube_link': business.youtube_link if business else '',

                # My Store — Policies
                'shipping_policy': business.shipping_policy if business else '',
                'return_policy': business.return_policy if business else '',
                'cancellation_policy': business.cancellation_policy if business else '',
            }
        })

    except Exception as error:

        print('Business profile fetch error:', error)

        return JsonResponse({
            'success': False,
            'message': 'Unable to load seller information.'
        }, status=500)
# =====================================
# SAVE SELLER COMPLIANCE
# =====================================

@login_required(login_url='/customer/pages/login.html')
@require_POST
def save_seller_compliance(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'seller'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Only sellers can submit compliance details.'
        }, status=403)

    try:
        gst_status = request.POST.get('gstStatus', '').strip().lower()
        fssai_status = request.POST.get('fssaiStatus', '').strip().lower()

        gst_document = request.FILES.get('gstDocument')
        fssai_document = request.FILES.get('fssaiDocument')

        remove_gst = request.POST.get('removeGstDocument') == 'true'
        remove_fssai = request.POST.get('removeFssaiDocument') == 'true'

        # Validate answers
        if gst_status not in ['yes', 'no']:
            return JsonResponse({
                'success': False,
                'message': 'Please select a valid GST status.'
            }, status=400)

        if fssai_status not in ['yes', 'no', 'na']:
            return JsonResponse({
                'success': False,
                'message': 'Please select a valid FSSAI status.'
            }, status=400)

        # Validate uploaded documents
        allowed_types = [
            'application/pdf',
            'image/jpeg',
            'image/png'
        ]

        for document in [gst_document, fssai_document]:

            if document:

                if document.content_type not in allowed_types:
                    return JsonResponse({
                        'success': False,
                        'message': 'Only PDF, JPG and PNG documents are allowed.'
                    }, status=400)

                if document.size > 5 * 1024 * 1024:
                    return JsonResponse({
                        'success': False,
                        'message': f'{document.name} exceeds the 5 MB limit.'
                    }, status=400)

        # Create or update compliance record
        compliance, created = SellerCompliance.objects.get_or_create(
            user=request.user
        )

        compliance.gst_status = gst_status
        compliance.fssai_status = fssai_status
        compliance.compliance_status = 'submitted'

        # Replace GST document if a new one is uploaded
        if gst_document:
            if compliance.gst_document:
                compliance.gst_document.delete(save=False)

            compliance.gst_document = gst_document

        elif remove_gst:
            if compliance.gst_document:
                compliance.gst_document.delete(save=False)

            compliance.gst_document = None

        # Replace FSSAI document if a new one is uploaded
        if fssai_document:
            if compliance.fssai_document:
                compliance.fssai_document.delete(save=False)

            compliance.fssai_document = fssai_document

        elif remove_fssai:
            if compliance.fssai_document:
                compliance.fssai_document.delete(save=False)

            compliance.fssai_document = None

        compliance.save()

        return JsonResponse({
            'success': True,
            'message': 'Compliance details submitted successfully!',
            'compliance_status': compliance.compliance_status
        })

    except Exception as error:

        print('Seller compliance save error:', error)

        return JsonResponse({
            'success': False,
            'message': 'Unable to save compliance details.'
        }, status=500)


# =====================================
# GET SELLER COMPLIANCE
# =====================================

@login_required(login_url='/customer/pages/login.html')
@ensure_csrf_cookie
@require_GET
def get_seller_compliance(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'seller'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Only sellers can access compliance details.'
        }, status=403)

    try:
        compliance = SellerCompliance.objects.filter(
            user=request.user
        ).first()

        if not compliance:
            return JsonResponse({
                'success': True,
                'profile': None
            })

        return JsonResponse({
            'success': True,
            'profile': {
                'gst_status': compliance.gst_status,
                'fssai_status': compliance.fssai_status,

                'gst_document': (
                    compliance.gst_document.url
                    if compliance.gst_document else ''
                ),

                'fssai_document': (
                    compliance.fssai_document.url
                    if compliance.fssai_document else ''
                ),

                'compliance_status': compliance.compliance_status
            }
        })

    except Exception as error:

        print('Seller compliance fetch error:', error)

        return JsonResponse({
            'success': False,
            'message': 'Unable to load compliance details.'
        }, status=500)

@login_required
@require_GET

def get_seller_products(request):

    if not request.user.is_authenticated:
        return JsonResponse({
            'success': False,
            'message': 'Please login first'
        }, status=401)

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'seller':
        return JsonResponse({
            'success': False,
            'message': 'Unauthorized access'
        }, status=403)

    try:
        products = Product.objects.filter(
            seller=request.user
        ).select_related(
            'subcategory',
            'subcategory__category'
        ).prefetch_related(
            'images'
        ).order_by('-created_at')

        product_data = []

        for product in products:
            images = [
                image.image.url
                for image in product.images.all()
                if image.image
            ]

            product_data.append({
                'id': product.id,
                'name': product.name,
                'description': product.description,
                'category': product.subcategory.category.name,
                'subcategory': product.subcategory.name,
                'selling_price': str(product.selling_price),
                'original_price': (
                    str(product.original_price)
                    if product.original_price is not None else ''
                ),
                'stock_quantity': product.stock_quantity,
                'sku': product.sku or '',
                'material': product.material,
                'weight': product.weight,
                'dimensions': product.dimensions,
                'tags': product.tags,
                'status': product.status,
                'making_status': product.making_status,
                'is_active': product.is_active,
                'images': images,
                'created_at': product.created_at.strftime('%Y-%m-%d'),
            })

        return JsonResponse({
            'success': True,
            'products': product_data,
            'total_products': len(product_data),
            'active_products': sum(
                1 for p in product_data if p['status'] == 'approved'
            ),
            'pending_products': sum(
                1 for p in product_data if p['status'] == 'pending'
            ),
            'draft_products': sum(
                1 for p in product_data if p['status'] == 'draft'
            ),
            'rejected_products': sum(
                1 for p in product_data if p['status'] == 'rejected'
            )
        })

    except Exception as e:
        print('Seller products error:', e)

        return JsonResponse({
            'success': False,
            'message': 'Unable to fetch products'
        }, status=500)


@login_required
@require_POST
def edit_seller_product(request, product_id):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'seller':
        return JsonResponse({
            'success': False,
            'message': 'Unauthorized access'
        }, status=403)

    try:
        product = get_object_or_404(
            Product,
            id=product_id,
            seller=request.user
        )

        name = request.POST.get('productName', '').strip()
        description = request.POST.get('description', '').strip()
        selling_price = request.POST.get('sellingPrice', '').strip()
        original_price = request.POST.get('originalPrice', '').strip()
        stock_quantity = request.POST.get('stockQuantity', '0').strip()
        category_name = request.POST.get('category', '').strip()
        subcategory_name = request.POST.get('subcategory', '').strip()

        if not all([
            name,
            description,
            selling_price,
            category_name,
            subcategory_name
        ]):
            return JsonResponse({
                'success': False,
                'message': 'Please fill all required fields'
            }, status=400)

        try:
            selling_price = Decimal(selling_price)
            original_price = Decimal(original_price) if original_price else None
            stock_quantity = int(stock_quantity)

            if selling_price <= 0 or stock_quantity < 0:
                raise ValueError

            if original_price is not None and original_price < 0:
                raise ValueError

        except (ValueError, InvalidOperation):
            return JsonResponse({
                'success': False,
                'message': 'Invalid price or stock quantity'
            }, status=400)

        category, _ = Category.objects.get_or_create(
            name=category_name
        )

        subcategory, _ = Subcategory.objects.get_or_create(
            category=category,
            name=subcategory_name
        )

        product.name = name
        product.description = description
        product.selling_price = selling_price
        product.original_price = original_price
        product.stock_quantity = stock_quantity
        product.subcategory = subcategory

        product.sku = request.POST.get('sku', '').strip() or None
        product.material = request.POST.get('material', '').strip()
        product.weight = request.POST.get('weight', '').strip()
        product.dimensions = request.POST.get('dimensions', '').strip()
        product.tags = request.POST.get('tags', '').strip()

        product.making_status = request.POST.get(
            'makingStatus',
            product.making_status
        )

        product.save()

        # Add newly uploaded images without deleting existing images
        uploaded_images = request.FILES.getlist('productImages')

        if uploaded_images:
            if product.images.count() + len(uploaded_images) > 5:
                return JsonResponse({
                    'success': False,
                    'message': 'Maximum 5 product images allowed'
                }, status=400)

            for uploaded_image in uploaded_images:
                if uploaded_image.size > 5 * 1024 * 1024:
                    return JsonResponse({
                        'success': False,
                        'message': 'Each image must be under 5MB'
                    }, status=400)

                ProductImage.objects.create(
                    product=product,
                    image=uploaded_image
                )

        return JsonResponse({
            'success': True,
            'message': 'Product updated successfully'
        })

    except Exception as e:
        print('Edit seller product error:', e)

        return JsonResponse({
            'success': False,
            'message': 'Unable to update product'
        }, status=500)

# =====================================
# GET SELLER ORDERS
# =====================================

@login_required(login_url='/customer/pages/login.html')
@require_GET
def get_seller_orders(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'seller'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Only sellers can access orders.'
        }, status=403)

    try:
        items = OrderItem.objects.filter(
            seller=request.user
        ).select_related(
            'order',
            'order__customer',
            'product'
        ).order_by('-order__created_at')

        orders = []

        for item in items:

            customer = item.order.customer

            customer_name = (
                customer.get_full_name()
                or customer.username
            )

            orders.append({
                'id': item.id,
                'order_number': item.order.order_number,
                'customer': customer_name,
                'customer_initial': customer_name[0].upper(),
                'product': item.product.name,
                'quantity': item.quantity,
                'order_date': item.order.created_at.strftime('%Y-%m-%d'),
                'display_date': item.order.created_at.strftime('%d %b %Y'),
                'amount': str(item.subtotal),
                'payment_method': item.order.payment_method,
                'status': item.status
            })

        return JsonResponse({
            'success': True,
            'orders': orders,
            'statistics': {
                'total': len(orders),
                'new': sum(item['status'] == 'New' for item in orders),
                'processing': sum(
                    item['status'] in [
                        'Accepted',
                        'Processing',
                        'Ready to Ship',
                        'Shipped'
                    ] for item in orders
                ),
                'completed': sum(
                    item['status'] == 'Delivered' for item in orders
                )
            }
        })

    except Exception as error:

        print('Seller orders fetch error:', error)

        return JsonResponse({
            'success': False,
            'message': 'Unable to load orders.'
        }, status=500)


# =====================================
# UPDATE SELLER ORDER STATUS
# =====================================

@login_required(login_url='/customer/pages/login.html')
@require_POST
def update_seller_order_status(request, item_id):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'seller'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Only sellers can update orders.'
        }, status=403)

    try:
        data = json.loads(request.body)
        new_status = data.get('status', '').strip()

        allowed_statuses = [
            'Accepted',
            'Processing',
            'Ready to Ship',
            'Shipped',
            'Delivered',
            'Cancelled'
        ]

        if new_status not in allowed_statuses:
            return JsonResponse({
                'success': False,
                'message': 'Invalid order status.'
            }, status=400)

        item = get_object_or_404(
            OrderItem,
            id=item_id,
            seller=request.user
        )

        item.status = new_status
        item.save(update_fields=['status'])

        return JsonResponse({
            'success': True,
            'message': 'Order status updated successfully!',
            'status': item.status
        })

    except json.JSONDecodeError:

        return JsonResponse({
            'success': False,
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as error:

        print('Seller order update error:', error)

        return JsonResponse({
            'success': False,
            'message': 'Unable to update order status.'
        }, status=500)

# ==========================================
# SELLER — GET INDIVIDUAL ORDER DETAILS
# ==========================================

@login_required(login_url='/customer/pages/login.html')
@require_GET
def get_seller_order_detail(request, item_id):

    if not request.user.groups.filter(name='seller').exists():
        return JsonResponse({
            'success': False,
            'message': 'Seller access required.'
        }, status=403)

    item = get_object_or_404(
        OrderItem.objects.select_related(
            'order',
            'order__customer',
            'product',
            'product__subcategory',
            'product__subcategory__category'
        ),
        id=item_id,
        seller=request.user
    )

    order = item.order
    customer = order.customer
    product = item.product

    images = product.images.all()

    product_image = (
        request.build_absolute_uri(images.first().image.url)
        if images and images.first().image
        else ''
    )

    return JsonResponse({
        'success': True,

        'order': {
            'id': item.id,
            'order_number': order.order_number,
            'date': order.created_at.strftime('%Y-%m-%d'),
            'status': item.status,

            'customer': {
                'name': customer.get_full_name() or customer.username,
                'email': customer.email or '',
                'phone': '',
                'address': order.shipping_address
            },

            'product': {
                'name': product.name,
                'category': product.subcategory.category.name,
                'description': product.description,
                'image': product_image,
                'quantity': item.quantity,
                'price': str(item.price),
                'subtotal': str(item.subtotal)
            },

            'payment': {
                'method': order.payment_method,
                'total': str(item.subtotal),
                'status': 'Not integrated'
            }
        }
    })


@login_required(login_url='/customer/pages/login.html')
@require_GET
def get_seller_earnings(request):

    if (
    not hasattr(request.user, 'profile')
    or request.user.profile.role != 'seller'
    ):
     return JsonResponse({
        'success': False,
        'message': 'Only sellers can access earnings.'
    }, status=403)
    
    seller_items = OrderItem.objects.filter(
        seller=request.user
    ).select_related('order')

    received_items = seller_items.filter(
        order__payment_status='completed'
    ).exclude(status='Cancelled')

    pending_items = seller_items.filter(
        order__payment_status='pending'
    ).exclude(status='Cancelled')

    total_earnings = received_items.aggregate(
        total=Sum('subtotal')
    )['total'] or 0

    today = timezone.localdate()

    monthly_earnings = received_items.filter(
        order__paid_at__year=today.year,
        order__paid_at__month=today.month
    ).aggregate(
        total=Sum('subtotal')
    )['total'] or 0

    pending_payments = pending_items.aggregate(
        total=Sum('subtotal')
    )['total'] or 0

    payments = []

    for item in seller_items.order_by('-order__created_at'):

        order = item.order

        payments.append({
            'transaction_id': order.transaction_id or 'Not generated',
            'date': (
                order.paid_at.strftime('%d %b %Y')
                if order.paid_at else
                order.created_at.strftime('%d %b %Y')
            ),
            'order_id': order.order_number,
            'amount': str(item.subtotal),
            'payment_method': order.payment_method,
            'status': order.payment_status,
        })

    monthly_data = received_items.filter(
        order__paid_at__isnull=False
    ).annotate(
        month=TruncMonth('order__paid_at')
    ).values('month').annotate(
        total=Sum('subtotal')
    ).order_by('month')

    chart_data = [
    {
        'year': entry['month'].year,
        'month': entry['month'].strftime('%b'),
        'amount': float(entry['total'])
    }
    for entry in monthly_data
]

    return JsonResponse({
        'success': True,
        'summary': {
            'total_earnings': float(total_earnings),
            'monthly_earnings': float(monthly_earnings),
            'pending_payments': float(pending_payments),
            'received_payments': float(total_earnings),
        },
        'payments': payments,
        'chart': chart_data,
    })

@login_required
@require_POST
def delete_seller_product(request, product_id):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'seller':
        return JsonResponse({
            'success': False,
            'message': 'Unauthorized access'
        }, status=403)

    product = get_object_or_404(
        Product,
        id=product_id,
        seller=request.user
    )

    product.delete()

    return JsonResponse({
        'success': True,
        'message': 'Product deleted successfully'
    })
@login_required
@require_POST
def update_seller_product_stock(request, product_id):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'seller':
        return JsonResponse({
            'success': False,
            'message': 'Unauthorized access'
        }, status=403)

    product = get_object_or_404(
        Product,
        id=product_id,
        seller=request.user
    )

    try:
        stock = int(request.POST.get('stock_quantity'))

        if stock < 0:
            raise ValueError

    except (ValueError, TypeError):
        return JsonResponse({
            'success': False,
            'message': 'Enter a valid stock quantity'
        }, status=400)

    product.stock_quantity = stock
    product.save(update_fields=['stock_quantity', 'updated_at'])

    return JsonResponse({
        'success': True,
        'message': 'Stock updated successfully',
        'stock_quantity': product.stock_quantity
    })
@login_required
@require_POST
def update_seller_product_making_status(request, product_id):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'seller':
        return JsonResponse({
            'success': False,
            'message': 'Unauthorized access'
        }, status=403)

    product = get_object_or_404(
        Product,
        id=product_id,
        seller=request.user
    )

    making_status = request.POST.get('making_status')

    allowed_statuses = [
        'not_started',
        'in_production',
        'ready'
    ]

    if making_status not in allowed_statuses:
        return JsonResponse({
            'success': False,
            'message': 'Invalid making status'
        }, status=400)

    product.making_status = making_status
    product.save(update_fields=['making_status', 'updated_at'])

    return JsonResponse({
        'success': True,
        'message': 'Making status updated successfully'
    })
@login_required
@require_POST
def toggle_seller_product_status(request, product_id):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'seller':
        return JsonResponse({
            'success': False,
            'message': 'Unauthorized access'
        }, status=403)

    product = get_object_or_404(
        Product,
        id=product_id,
        seller=request.user
    )

    product.is_active = not product.is_active
    product.save(update_fields=['is_active', 'updated_at'])

    return JsonResponse({
        'success': True,
        'is_active': product.is_active,
        'message': 'Product status updated successfully'
    })

# ==========================================
# SELLER ANALYTICS API
# ==========================================

@login_required
def get_seller_analytics(request):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'seller':
        return JsonResponse({
            'success': False,
            'message': 'Seller access required.'
        }, status=403)

    try:
        from .models import OrderItem

        period = request.GET.get('period', '30')

        if period not in ['7', '30', '90', '365']:
            period = '30'

        days = int(period)

        today = timezone.localdate()

        start_date = today - timedelta(days=days - 1)
        previous_end = start_date - timedelta(days=1)
        previous_start = previous_end - timedelta(days=days - 1)

        seller_items = OrderItem.objects.filter(
            seller=request.user
        )

        current_items = seller_items.filter(
            order__created_at__date__range=(start_date, today)
        )

        previous_items = seller_items.filter(
            order__created_at__date__range=(
                previous_start,
                previous_end
            )
        )

        # ==================================
        # SALES CALCULATION
        # ==================================

        paid_items = current_items.filter(
            order__payment_status='completed',
            order__paid_at__isnull=False
        ).exclude(status='Cancelled')

        previous_paid_items = previous_items.filter(
            order__payment_status='completed',
            order__paid_at__isnull=False
        ).exclude(status='Cancelled')

        sales = paid_items.aggregate(
            total=Sum('subtotal')
        )['total'] or 0

        previous_sales = previous_paid_items.aggregate(
            total=Sum('subtotal')
        )['total'] or 0

        # ==================================
        # ORDER CALCULATION
        # ==================================

        total_orders = current_items.values(
            'order_id'
        ).distinct().count()

        previous_orders = previous_items.values(
            'order_id'
        ).distinct().count()

        paid_orders = paid_items.values(
            'order_id'
        ).distinct().count()

        # ==================================
        # PRODUCTS SOLD
        # ==================================

        products_sold = current_items.exclude(
            status='Cancelled'
        ).aggregate(
            total=Sum('quantity')
        )['total'] or 0

        previous_products_sold = previous_items.exclude(
            status='Cancelled'
        ).aggregate(
            total=Sum('quantity')
        )['total'] or 0

        # ==================================
        # AVERAGE ORDER VALUE
        # ==================================

        average_order = (
            float(sales) / paid_orders
            if paid_orders else 0
        )

        previous_paid_orders = previous_paid_items.values(
            'order_id'
        ).distinct().count()

        previous_average = (
            float(previous_sales) / previous_paid_orders
            if previous_paid_orders else 0
        )

        # ==================================
        # GROWTH HELPER
        # ==================================

        def calculate_growth(current, previous):

            if previous == 0:
                return 100 if current > 0 else 0

            return round(
                ((float(current) - float(previous)) /
                 float(previous)) * 100,
                1
            )

        # ==================================
        # ORDER INSIGHTS
        # ==================================

        completed = current_items.filter(
            status='Delivered'
        ).values('order_id').distinct().count()

        cancelled = current_items.filter(
            status='Cancelled'
        ).values('order_id').distinct().count()

        pending = total_orders - completed - cancelled

        # ==================================
        # SALES CHART DATA
        # ==================================

        def get_chart_data(trunc_function, date_format):

            grouped = paid_items.annotate(
                bucket=trunc_function('order__paid_at')
            ).values('bucket').annotate(
                total=Sum('subtotal')
            ).order_by('bucket')

            labels = []
            values = []

            for item in grouped:
                if item['bucket']:
                    labels.append(
                      item['bucket'].strftime(date_format)
                        
                    )
                    values.append(float(item['total'] or 0))

            return {
                'labels': labels,
                'values': values
            }

        sales_chart = {
            'daily': get_chart_data(TruncDate, '%d %b'),
            'weekly': get_chart_data(TruncWeek, 'Week %d %b'),
            'monthly': get_chart_data(TruncMonth, '%b %Y')
        }

        # ==================================
        # TOP SELLING PRODUCTS
        # ==================================

        top_products = current_items.exclude(
            status='Cancelled'
        ).values(
            'product__name',
            'product__subcategory__category__name'
        ).annotate(
            sold=Sum('quantity'),
            revenue=Sum('subtotal')
        ).order_by('-sold')[:4]

        top_products_data = []

        for item in top_products:
            top_products_data.append({
                'name': item['product__name'],
                'category': item[
                    'product__subcategory__category__name'
                ],
                'sold': item['sold'],
                'revenue': float(item['revenue'] or 0)
            })

        # ==================================
        # BEST PERFORMING CATEGORY
        # ==================================

        best_category = current_items.exclude(
            status='Cancelled'
        ).values(
            'product__subcategory__category__name'
        ).annotate(
            total_sold=Sum('quantity')
        ).order_by('-total_sold').first()

        best_category_name = (
            best_category[
                'product__subcategory__category__name'
            ] if best_category else 'No sales yet'
        )

        # ==================================
        # STORE PERFORMANCE
        # ==================================

        sales_growth = calculate_growth(
            sales,
            previous_sales
        )

        if sales_growth > 0:
            performance = 'Growing steadily'
        elif sales_growth < 0:
            performance = 'Sales need attention'
        else:
            performance = 'Performance is stable'

        # ==================================
        # RESPONSE
        # ==================================

        return JsonResponse({

            'success': True,

            'period': period,

            'overview': {
                'sales': float(sales),
                'orders': total_orders,
                'products_sold': products_sold,
                'average_order': round(average_order, 2),

                'sales_growth': sales_growth,

                'orders_growth': calculate_growth(
                    total_orders,
                    previous_orders
                ),

                'products_growth': calculate_growth(
                    products_sold,
                    previous_products_sold
                ),

                'average_growth': calculate_growth(
                    average_order,
                    previous_average
                )
            },

            'order_insights': {
                'completed': completed,
                'pending': pending,
                'cancelled': cancelled
            },

            'sales_chart': sales_chart,

            'top_products': top_products_data,

            'best_category': best_category_name,

            'customer_orders': total_orders,

            'store_performance': performance

        })

    except Exception as e:

        print('Seller Analytics Error:', str(e))

        return JsonResponse({
            'success': False,
            'message': 'Unable to load analytics data.'
        }, status=500)
@login_required(login_url='/customer/pages/login.html')
@require_GET
def get_seller_settings(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'seller'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Seller access required.'
        }, status=403)

    seller, _ = SellerProfile.objects.get_or_create(
        user=request.user,
        defaults={
            'full_name': request.user.get_full_name() or request.user.username,
            'public_email': request.user.email,
            'public_phone': ''
        }
    )

    settings, _ = SellerSettings.objects.get_or_create(
        user=request.user
    )

    name_parts = seller.full_name.split(' ', 1)

    return JsonResponse({
        'success': True,

        'account': {
            'first_name': name_parts[0] if name_parts else '',
            'last_name': name_parts[1] if len(name_parts) > 1 else '',
            'email': seller.public_email,
            'phone': seller.public_phone
        },

        'theme': settings.theme,

        'notifications': {
            'newOrderNotification': settings.new_order_notification,
            'paymentNotification': settings.payment_notification,
            'productNotification': settings.product_notification,
            'promotionNotification': settings.promotion_notification
        },

        'privacy': {
            'publicStoreVisibility': settings.public_store_visibility,
            'showContactInformation': settings.show_contact_information
        },

        'store': {
            'storeAvailability': settings.store_availability,
            'storeNotice': settings.store_notice
        }
    })
@login_required(login_url='/customer/pages/login.html')
@require_POST
def save_seller_settings(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'seller'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Seller access required.'
        }, status=403)

    try:
        import json

        data = json.loads(request.body)

        seller, _ = SellerProfile.objects.get_or_create(
            user=request.user,
            defaults={
                'full_name': request.user.get_full_name() or request.user.username,
                'public_email': request.user.email,
                'public_phone': ''
            }
        )

        settings, _ = SellerSettings.objects.get_or_create(
            user=request.user
        )

        section = data.get('section')

        if section == 'account':

            first_name = data.get('first_name', '').strip()
            last_name = data.get('last_name', '').strip()
            email = data.get('email', '').strip()
            phone = data.get('phone', '').strip()

            if not first_name or not email or not phone:
                return JsonResponse({
                    'success': False,
                    'message': 'Please fill in all required account fields.'
                }, status=400)

            from django.core.validators import validate_email
            from django.core.exceptions import ValidationError

            try:
                validate_email(email)
            except ValidationError:
                return JsonResponse({
                    'success': False,
                    'message': 'Please enter a valid email address.'
                }, status=400)

            seller.full_name = f"{first_name} {last_name}".strip()
            seller.public_email = email
            seller.public_phone = phone
            seller.save()

        elif section == 'theme':

            theme = data.get('theme')

            if theme not in ['light', 'dark', 'system']:
                return JsonResponse({
                    'success': False,
                    'message': 'Invalid theme.'
                }, status=400)

            settings.theme = theme

        elif section == 'notifications':

            mapping = {
                'newOrderNotification': 'new_order_notification',
                'paymentNotification': 'payment_notification',
                'productNotification': 'product_notification',
                'promotionNotification': 'promotion_notification'
            }

            for key, field in mapping.items():
                if key in data:
                    setattr(settings, field, bool(data[key]))

        elif section == 'privacy':

            mapping = {
                'publicStoreVisibility': 'public_store_visibility',
                'showContactInformation': 'show_contact_information'
            }

            for key, field in mapping.items():
                if key in data:
                    setattr(settings, field, bool(data[key]))

        elif section == 'store':

            if 'storeAvailability' in data:
                settings.store_availability = bool(
                    data['storeAvailability']
                )

            if 'storeNotice' in data:
                settings.store_notice = data['storeNotice'].strip()

        else:
            return JsonResponse({
                'success': False,
                'message': 'Invalid settings section.'
            }, status=400)

        settings.save()

        return JsonResponse({
            'success': True,
            'message': 'Settings saved successfully.'
        })

    except Exception as error:

        print('Seller settings save error:', error)

        return JsonResponse({
            'success': False,
            'message': 'Unable to save settings.'
        }, status=500)
@login_required(login_url='/customer/pages/login.html')
@require_GET
def get_seller_notifications(request):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'seller':
        return JsonResponse({
            'success': False,
            'message': 'Seller access required.'
        }, status=403)

    notifications = SellerNotification.objects.filter(
        seller=request.user
    )

    data = []

    for notification in notifications:
        data.append({
            'id': notification.id,
            'title': notification.title,
            'message': notification.message,
            'category': notification.category,
            'is_read': notification.is_read,
            'created_at': notification.created_at.isoformat(),
        })

    return JsonResponse({
        'success': True,
        'notifications': data,
        'unread_count': notifications.filter(is_read=False).count(),
        'total_count': notifications.count()
    })
@login_required(login_url='/customer/pages/login.html')
@require_POST
def mark_seller_notification_read(request, notification_id):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'seller':
        return JsonResponse({'success': False}, status=403)

    notification = get_object_or_404(
        SellerNotification,
        id=notification_id,
        seller=request.user
    )

    notification.is_read = True
    notification.save(update_fields=['is_read'])

    return JsonResponse({
        'success': True,
        'message': 'Notification marked as read.'
    })
@login_required(login_url='/customer/pages/login.html')
@require_POST
def mark_all_seller_notifications_read(request):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'seller':
        return JsonResponse({'success': False}, status=403)

    SellerNotification.objects.filter(
        seller=request.user,
        is_read=False
    ).update(is_read=True)

    return JsonResponse({
        'success': True,
        'message': 'All notifications marked as read.'
    })
@login_required(login_url='/customer/pages/login.html')
@require_POST
def clear_seller_notifications(request):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'seller':
        return JsonResponse({'success': False}, status=403)

    SellerNotification.objects.filter(
        seller=request.user
    ).delete()

    return JsonResponse({
        'success': True,
        'message': 'All notifications cleared.'
    })

# ==========================================
# CUSTOMER - PUBLIC CATEGORIES
# ==========================================


@require_GET
def get_customer_categories(request):

    try:
        from django.db.models import Count, Q

        categories = Category.objects.filter(
            is_active=True
        ).annotate(
            product_count=Count(
                'subcategories__products',
                filter=Q(
                    subcategories__products__status='approved',
                    subcategories__products__is_active=True
                ),
                distinct=True
            )
        ).order_by('name')

        category_data = []

        for category in categories:
            category_data.append({
                'id': category.id,
                'name': category.name,
                'description': category.description,
                'product_count': category.product_count,
                'image': (
                    request.build_absolute_uri(category.image.url)
                    if category.image else None
                )
            })

        return JsonResponse({
            'success': True,
            'categories': category_data
        })

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)

# ==========================================
# CUSTOMER - PUBLIC PRODUCT LISTING
# ==========================================

@require_GET
def get_customer_products(request):

    try:
        from django.db.models import Q

        products = Product.objects.filter(
            status='approved',
            is_active=True
        ).select_related(
            'seller',
            'subcategory',
            'subcategory__category'
        ).prefetch_related('images').order_by('-created_at')

        # Category filter
        category = request.GET.get('category', '').strip()

        if category:
            products = products.filter(
                subcategory__category__name__iexact=category
            )

        # Search filter
        search = request.GET.get('search', '').strip()

        if search:
            products = products.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search) |
                Q(tags__icontains=search) |
                Q(subcategory__name__icontains=search) |
                Q(subcategory__category__name__icontains=search)
            )

        product_data = []

        for product in products:

            images = [
                request.build_absolute_uri(image.image.url)
                for image in product.images.all()
                if image.image
            ]

            seller_name = product.seller.username
            store_name = ''

            seller_profile = getattr(
                product.seller, 'seller_profile', None
            )

            business_profile = getattr(
                product.seller, 'business_profile', None
            )

            if seller_profile and seller_profile.full_name:
                seller_name = seller_profile.full_name

            if business_profile:
                store_name = business_profile.business_name

            product_data.append({
                'id': product.id,
                'name': product.name,
                'description': product.description,
                'selling_price': str(product.selling_price),
                'original_price': (
                    str(product.original_price)
                    if product.original_price is not None
                    else None
                ),
                'stock_quantity': product.stock_quantity,
                'category': product.subcategory.category.name,
                'subcategory': product.subcategory.name,
                'material': product.material,
                'weight': product.weight,
                'dimensions': product.dimensions,
                'tags': product.tags,
                'images': images,
                'seller_name': seller_name,
                'store_name': store_name,
                'making_status': product.making_status,
                'created_at': product.created_at.isoformat()
            })

        return JsonResponse({
            'success': True,
            'total_products': len(product_data),
            'products': product_data
        })

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)

# ==========================================
# CUSTOMER - PRODUCT DETAILS
# ==========================================

@require_GET
def get_customer_product_detail(request, product_id):

    try:
        product = get_object_or_404(
            Product.objects.select_related(
                'seller',
                'subcategory',
                'subcategory__category'
            ).prefetch_related('images'),
            id=product_id,
            status='approved',
            is_active=True
        )

        # Product images
        images = [
            request.build_absolute_uri(image.image.url)
            for image in product.images.all()
            if image.image
        ]

        # Seller information
        seller_name = product.seller.username
        store_name = ''

        seller_profile = getattr(
            product.seller,
            'seller_profile',
            None
        )

        business_profile = getattr(
            product.seller,
            'business_profile',
            None
        )

        if seller_profile and seller_profile.full_name:
            seller_name = seller_profile.full_name

        if business_profile:
            store_name = business_profile.business_name

        # Related products from the same category
        related_products = Product.objects.filter(
            subcategory__category=product.subcategory.category,
            status='approved',
            is_active=True
        ).exclude(
            id=product.id
        ).select_related(
            'seller',
            'subcategory'
        ).prefetch_related(
            'images'
        )[:4]

        related_data = []

        for item in related_products:

            item_image = item.images.first()

            related_data.append({
                'id': item.id,
                'name': item.name,
                'selling_price': str(item.selling_price),
                'image': (
                    request.build_absolute_uri(item_image.image.url)
                    if item_image and item_image.image
                    else None
                ),
                'seller_name': (
                    item.seller.seller_profile.full_name
                    if hasattr(item.seller, 'seller_profile')
                    else item.seller.username
                )
            })

        return JsonResponse({
            'success': True,

            'product': {
                'id': product.id,
                'name': product.name,
                'description': product.description,
                'selling_price': str(product.selling_price),
                'original_price': (
                    str(product.original_price)
                    if product.original_price is not None
                    else None
                ),
                'stock_quantity': product.stock_quantity,
                'category': product.subcategory.category.name,
                'subcategory': product.subcategory.name,
                'material': product.material,
                'weight': product.weight,
                'dimensions': product.dimensions,
                'tags': product.tags,
                'images': images,
                'seller_name': seller_name,
                'store_name': store_name,
                'making_status': product.making_status
            },

            'related_products': related_data
        })

    except Http404:
        return JsonResponse({
            'success': False,
            'message': 'Product not found or unavailable.'
        }, status=404)

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)
# ==========================================
# CUSTOMER WISHLIST APIs
# ==========================================

@login_required(login_url='/customer/pages/login.html')
@require_GET
def get_customer_wishlist(request):
    try:
        wishlist_items = WishlistItem.objects.filter(
            user=request.user,
            product__status='approved',
            product__is_active=True
        ).select_related(
            'product',
            'product__subcategory',
            'product__subcategory__category',
            'product__seller'
        ).prefetch_related('product__images')

        wishlist = []

        for item in wishlist_items:
            product = item.product
            images = [
                request.build_absolute_uri(image.image.url)
                for image in product.images.all()
                if image.image
            ]

            wishlist.append({
                'wishlist_id': item.id,
                'id': product.id,
                'name': product.name,
                'category': product.subcategory.category.name,
                'subcategory': product.subcategory.name,
                'seller': product.seller.username,
                'price': str(product.selling_price),
                'image': images[0] if images else None,
                'stock_quantity': product.stock_quantity
            })

        return JsonResponse({
            'success': True,
            'wishlist': wishlist,
            'count': len(wishlist)
        })

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)


@login_required(login_url='/customer/pages/login.html')
@require_POST
def add_customer_wishlist(request, product_id):
    try:
        product = get_object_or_404(
            Product,
            id=product_id,
            status='approved',
            is_active=True
        )

        item, created = WishlistItem.objects.get_or_create(
            user=request.user,
            product=product
        )

        return JsonResponse({
            'success': True,
            'message': 'Product added to wishlist.' if created
                       else 'Product is already in your wishlist.',
            'wishlist_id': item.id
        })

    except Http404:
        return JsonResponse({
            'success': False,
            'message': 'Product not found or unavailable.'
        }, status=404)

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)


@login_required(login_url='/customer/pages/login.html')
@require_POST
def remove_customer_wishlist(request, product_id):
    try:
        deleted, _ = WishlistItem.objects.filter(
            user=request.user,
            product_id=product_id
        ).delete()

        if not deleted:
            return JsonResponse({
                'success': False,
                'message': 'Wishlist item not found.'
            }, status=404)

        return JsonResponse({
            'success': True,
            'message': 'Product removed from wishlist.'
        })

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)


@login_required(login_url='/customer/pages/login.html')
@require_POST
def clear_customer_wishlist(request):
    try:
        WishlistItem.objects.filter(user=request.user).delete()

        return JsonResponse({
            'success': True,
            'message': 'Wishlist cleared successfully.'
        })

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)

# ==========================================
# CUSTOMER CART APIs
# ==========================================

import json
from decimal import Decimal


@login_required(login_url='/customer/pages/login.html')
@require_GET
def get_customer_cart(request):
    try:
        cart_items = CartItem.objects.filter(
            user=request.user,
            product__status='approved',
            product__is_active=True
        ).select_related(
            'product',
            'product__subcategory',
            'product__subcategory__category'
        ).prefetch_related('product__images')

        cart = []

        for item in cart_items:
            product = item.product

            images = [
                request.build_absolute_uri(image.image.url)
                for image in product.images.all()
                if image.image
            ]

            cart.append({
                'id': product.id,
                'name': product.name,
                'price': str(product.selling_price),
                'image': images[0] if images else None,
                'quantity': item.quantity,
                'stock_quantity': product.stock_quantity,
                'category': product.subcategory.category.name
            })

        return JsonResponse({
            'success': True,
            'cart': cart,
            'count': sum(item['quantity'] for item in cart)
        })

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)


@login_required(login_url='/customer/pages/login.html')
@require_POST
def add_customer_cart(request, product_id):
    try:
        product = get_object_or_404(
            Product,
            id=product_id,
            status='approved',
            is_active=True
        )

        if product.stock_quantity <= 0:
            return JsonResponse({
                'success': False,
                'message': 'Product is out of stock.'
            }, status=400)

        try:
            data = json.loads(request.body or '{}')
            quantity = int(data.get('quantity', 1))
        except (ValueError, TypeError, json.JSONDecodeError):
            return JsonResponse({
                'success': False,
                'message': 'Invalid quantity.'
            }, status=400)

        if quantity < 1:
            return JsonResponse({
                'success': False,
                'message': 'Quantity must be at least 1.'
            }, status=400)

        item = CartItem.objects.filter(
            user=request.user,
            product=product
        ).first()

        current_quantity = item.quantity if item else 0

        if current_quantity + quantity > product.stock_quantity:
            return JsonResponse({
                'success': False,
                'message': 'Requested quantity exceeds available stock.'
            }, status=400)

        if item:
            item.quantity += quantity
            item.save()
        else:
            item = CartItem.objects.create(
                user=request.user,
                product=product,
                quantity=quantity
            )

        return JsonResponse({
            'success': True,
            'message': 'Product added to cart.',
            'quantity': item.quantity
        })

    except Http404:
        return JsonResponse({
            'success': False,
            'message': 'Product not found or unavailable.'
        }, status=404)

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)


@login_required(login_url='/customer/pages/login.html')
@require_POST
def update_customer_cart(request, product_id):
    try:
        data = json.loads(request.body or '{}')
        quantity = int(data.get('quantity', 0))

        if quantity < 1:
            return JsonResponse({
                'success': False,
                'message': 'Quantity must be at least 1.'
            }, status=400)

        item = get_object_or_404(
            CartItem.objects.select_related('product'),
            user=request.user,
            product_id=product_id
        )

        if quantity > item.product.stock_quantity:
            return JsonResponse({
                'success': False,
                'message': 'Requested quantity exceeds available stock.'
            }, status=400)

        item.quantity = quantity
        item.save()

        return JsonResponse({
            'success': True,
            'message': 'Cart quantity updated.',
            'quantity': item.quantity
        })

    except Http404:
        return JsonResponse({
            'success': False,
            'message': 'Cart item not found.'
        }, status=404)

    except (ValueError, TypeError, json.JSONDecodeError):
        return JsonResponse({
            'success': False,
            'message': 'Invalid quantity.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)


@login_required(login_url='/customer/pages/login.html')
@require_POST
def remove_customer_cart(request, product_id):
    try:
        deleted, _ = CartItem.objects.filter(
            user=request.user,
            product_id=product_id
        ).delete()

        if not deleted:
            return JsonResponse({
                'success': False,
                'message': 'Cart item not found.'
            }, status=404)

        return JsonResponse({
            'success': True,
            'message': 'Product removed from cart.'
        })

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)


@login_required(login_url='/customer/pages/login.html')
@require_POST
def clear_customer_cart(request):
    try:
        CartItem.objects.filter(user=request.user).delete()

        return JsonResponse({
            'success': True,
            'message': 'Cart cleared successfully.'
        })

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)
# ==========================================
# CUSTOMER — PLACE ORDER (CASH ON DELIVERY)
# ==========================================

@login_required(login_url='/customer/pages/login.html')
@require_POST
def place_customer_order(request):

    # Customer access check
    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'customer'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Only customers can place orders.'
        }, status=403)

    try:
        data = json.loads(request.body or '{}')

        # =====================================
        # CUSTOMER DETAILS
        # =====================================

        customer_name = data.get('customer_name', '').strip()
        customer_email = data.get('customer_email', '').strip()
        customer_phone = data.get('customer_phone', '').strip()

        address = data.get('address', '').strip()
        city = data.get('city', '').strip()
        state = data.get('state', '').strip()
        pincode = data.get('pincode', '').strip()

        landmark = data.get('landmark', '').strip()
        order_note = data.get('order_note', '').strip()

        payment_method = data.get('payment_method', 'COD')

        if not all([
            customer_name,
            customer_email,
            customer_phone,
            address,
            city,
            state,
            pincode
        ]):
            return JsonResponse({
                'success': False,
                'message': 'Please fill in all required delivery details.'
            }, status=400)

        # Validate email
        from django.core.validators import validate_email
        from django.core.exceptions import ValidationError

        try:
            validate_email(customer_email)
        except ValidationError:
            return JsonResponse({
                'success': False,
                'message': 'Please enter a valid email address.'
            }, status=400)

        # Validate phone
        if (
            not customer_phone.isdigit()
            or len(customer_phone) != 10
            or customer_phone[0] not in '6789'
        ):
            return JsonResponse({
                'success': False,
                'message': 'Enter a valid 10-digit mobile number.'
            }, status=400)

        # Validate pincode
        if not pincode.isdigit() or len(pincode) != 6:
            return JsonResponse({
                'success': False,
                'message': 'Enter a valid 6-digit pincode.'
            }, status=400)

        # COD only
        if payment_method != 'COD':
            return JsonResponse({
                'success': False,
                'message': 'Only Cash on Delivery is available.'
            }, status=400)

        # =====================================
        # CREATE ORDER TRANSACTION
        # =====================================

        with transaction.atomic():

            cart_items = list(
                CartItem.objects.select_for_update().filter(
                    user=request.user
                ).select_related('product', 'product__seller')
            )

            if not cart_items:
                return JsonResponse({
                    'success': False,
                    'message': 'Your cart is empty.'
                }, status=400)

            # Lock products and verify availability
            product_ids = [item.product_id for item in cart_items]

            locked_products = {
                product.id: product
                for product in Product.objects.select_for_update().filter(
                    id__in=product_ids,
                    status='approved',
                    is_active=True
                )
            }

            total_amount = Decimal('0.00')
            delivery_fee = Decimal('50.00')
            order_items_data = []

            for cart_item in cart_items:

                product = locked_products.get(cart_item.product_id)

                if not product:
                    return JsonResponse({
                        'success': False,
                        'message': (
                            f'{cart_item.product.name} is no longer available.'
                        )
                    }, status=400)

                if cart_item.quantity > product.stock_quantity:
                    return JsonResponse({
                        'success': False,
                        'message': (
                            f'Insufficient stock for {product.name}. '
                            f'Available stock: {product.stock_quantity}.'
                        )
                    }, status=400)

                price = product.selling_price
                subtotal = price * cart_item.quantity

                total_amount += subtotal

                order_items_data.append({
                    'product': product,
                    'quantity': cart_item.quantity,
                    'price': price,
                    'subtotal': subtotal
                })
            total_amount += delivery_fee
            # =====================================
            # SHIPPING ADDRESS
            # =====================================

            shipping_address = (
                f'{customer_name}\n'
                f'Phone: {customer_phone}\n'
                f'Email: {customer_email}\n'
                f'{address}\n'
                f'Landmark: {landmark}\n'
                f'{city}, {state} - {pincode}\n'
                f'India'
            )

            # =====================================
            # SAVE CUSTOMER ADDRESS
            # =====================================

            CustomerAddress.objects.filter(
                user=request.user,
                is_default=True
            ).update(is_default=False)

            CustomerAddress.objects.get_or_create(
                user=request.user,
                full_name=customer_name,
                phone=customer_phone,
                address_line=address,
                city=city,
                state=state,
                pincode=pincode,
                country='India',
                defaults={
                    'is_default': True
                }
            )

            # =====================================
            # CREATE ORDER
            # =====================================

            order_number = (
                'SS' + uuid.uuid4().hex[:12].upper()
            )

            order = Order.objects.create(
                customer=request.user,
                order_number=order_number,
                shipping_address=shipping_address,
                payment_method='COD',
                payment_status='pending',
                total_amount=total_amount,
                status='New'
            )

            # =====================================
            # CREATE ORDER ITEMS AND UPDATE STOCK
            # =====================================

            for item_data in order_items_data:

                product = item_data['product']

                OrderItem.objects.create(
                    order=order,
                    seller=product.seller,
                    product=product,
                    quantity=item_data['quantity'],
                    price=item_data['price'],
                    subtotal=item_data['subtotal'],
                    status='New'
                )

                # Reduce available stock
                product.stock_quantity -= item_data['quantity']

                product.save(
                    update_fields=['stock_quantity', 'updated_at']
                )

            # Clear customer's cart
            CartItem.objects.filter(
                user=request.user
            ).delete()

        # =====================================
        # SUCCESS RESPONSE
        # =====================================

        return JsonResponse({
            'success': True,
            'message': 'Your order has been placed successfully!',

            'order': {
                'id': order.id,
                'order_number': order.order_number,
                'total_amount': str(order.total_amount),
                'payment_method': order.payment_method,
                'payment_status': order.payment_status,
                'status': order.status,
                'customer_name': customer_name,
                'customer_email': customer_email,
                'customer_phone': customer_phone,
                'shipping_address': order.shipping_address,
                'order_note': order_note,
                'created_at': order.created_at.isoformat()
            }
        })

    except json.JSONDecodeError:

        return JsonResponse({
            'success': False,
            'message': 'Invalid order request.'
        }, status=400)

    except Exception as error:

        print('Customer order placement error:', error)

        return JsonResponse({
            'success': False,
            'message': 'Unable to place your order. Please try again.'
        }, status=500)
    
# ==========================================
# CUSTOMER — GET MY ORDERS
# ==========================================

@login_required(login_url='/customer/pages/login.html')
@require_GET
def get_customer_orders(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'customer'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Customer access required.'
        }, status=403)

    orders = (
        Order.objects
        .filter(customer=request.user)
        .prefetch_related('items__product__images')
        .order_by('-created_at')
    )

    order_list = []

    for order in orders:

        items = []

        for item in order.items.all():

            product = item.product
            image_url = ''

            first_image = product.images.first()

            if first_image and first_image.image:
                image_url = request.build_absolute_uri(
                    first_image.image.url
                )

            items.append({
                'id': item.id,
                'product_id': product.id,
                'name': product.name,
                'image': image_url,
                'quantity': item.quantity,
                'price': str(item.price),
                'subtotal': str(item.subtotal),
                'status': item.status
            })

        customer_name = request.user.get_full_name()

        if not customer_name:
            customer_name = request.user.username

        customer_phone = ''

        if hasattr(request.user, 'profile'):
            customer_phone = request.user.profile.phone or ''

        order_list.append({
            'id': order.id,
            'order_number': order.order_number,
            'customer_name': customer_name,
            'customer_email': request.user.email,
            'customer_phone': customer_phone,
            'total_amount': str(order.total_amount),
            'payment_method': order.payment_method,
            'payment_status': order.payment_status,
            'status': order.status,
            'shipping_address': order.shipping_address,
            'created_at': order.created_at.isoformat(),
            'items': items
        })

    return JsonResponse({
        'success': True,
        'orders': order_list,
        'count': len(order_list)
    })
@login_required(login_url='/customer/pages/login.html')
@require_GET
def get_customer_account(request):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'customer':
        return JsonResponse({
            'success': False,
            'message': 'Customer access required.'
        }, status=403)

    user = request.user
    profile = user.profile

    address = CustomerAddress.objects.filter(
        user=user,
        is_default=True
    ).first()

    return JsonResponse({
        'success': True,
        'account': {
            'name': user.first_name or user.username,
            'email': user.email,
            'phone': profile.phone or '',
            'gender': profile.gender or '',
            'date_of_birth': profile.date_of_birth.isoformat() if profile.date_of_birth else '',
            'address': address.address_line if address else '',
            'city': address.city if address else '',
            'state': address.state if address else '',
            'pincode': address.pincode if address else '',
        }
    })


@login_required(login_url='/customer/pages/login.html')
@require_POST
def save_customer_account(request):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'customer':
        return JsonResponse({
            'success': False,
            'message': 'Customer access required.'
        }, status=403)

    try:
        data = json.loads(request.body)

        user = request.user
        profile = user.profile

        name = data.get('name', '').strip()
        email = data.get('email', '').strip()
        phone = data.get('phone', '').strip()
        gender = data.get('gender', '').strip()
        dob = data.get('date_of_birth', '').strip()

        if not name or not email or not phone:
            return JsonResponse({
                'success': False,
                'message': 'Name, email and phone are required.'
            }, status=400)

        if len(phone) != 10 or not phone.isdigit() or phone[0] not in '6789':
            return JsonResponse({
                'success': False,
                'message': 'Enter a valid 10-digit mobile number.'
            }, status=400)

        if dob:
            from datetime import date
            date_of_birth = date.fromisoformat(dob)
            if date_of_birth > date.today():
                return JsonResponse({
                    'success': False,
                    'message': 'Date of birth cannot be in the future.'
                }, status=400)
        else:
            date_of_birth = None

        user.first_name = name
        user.email = email
        user.save()

        profile.phone = phone
        profile.gender = gender
        profile.date_of_birth = date_of_birth
        profile.save()

        address_text = ', '.join(
            part for part in [
                data.get('address', '').strip(),
                data.get('street', '').strip()
            ] if part
        )

        city = data.get('city', '').strip()
        state = data.get('state', '').strip()
        pincode = data.get('pincode', '').strip()

        if address_text or city or state or pincode:
            if not all([address_text, city, state, pincode]):
                return JsonResponse({
                    'success': False,
                    'message': 'Please complete all address fields.'
                }, status=400)

            if len(pincode) != 6 or not pincode.isdigit():
                return JsonResponse({
                    'success': False,
                    'message': 'Enter a valid 6-digit pincode.'
                }, status=400)

            CustomerAddress.objects.update_or_create(
                user=user,
                is_default=True,
                defaults={
                    'full_name': name,
                    'phone': phone,
                    'address_line': address_text,
                    'city': city,
                    'state': state,
                    'pincode': pincode,
                    'country': 'India',
                }
            )

        current_password = data.get('current_password', '')
        new_password = data.get('new_password', '')
        confirm_password = data.get('confirm_password', '')

        if current_password or new_password or confirm_password:

            if not all([current_password, new_password, confirm_password]):
                return JsonResponse({
                    'success': False,
                    'message': 'Fill all password fields.'
                }, status=400)

            if not user.check_password(current_password):
                return JsonResponse({
                    'success': False,
                    'message': 'Current password is incorrect.'
                }, status=400)

            if new_password != confirm_password:
                return JsonResponse({
                    'success': False,
                    'message': 'New passwords do not match.'
                }, status=400)

            if len(new_password) < 8:
                return JsonResponse({
                    'success': False,
                    'message': 'Password must contain at least 8 characters.'
                }, status=400)

            from django.contrib.auth import update_session_auth_hash
            user.set_password(new_password)
            user.save()
            update_session_auth_hash(request, user)

        return JsonResponse({
            'success': True,
            'message': 'Account updated successfully.'
        })

    except ValueError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid date format.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': str(e)
        }, status=500)


@login_required(login_url='/customer/pages/login.html')
@require_GET
def get_admin_dashboard_stats(request):

    # Admin access check
    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    total_users = User.objects.filter(
        profile__role__in=['customer', 'seller']
    ).count()

    total_sellers = User.objects.filter(
        profile__role='seller'
    ).count()

    total_orders = Order.objects.count()

    total_revenue = Order.objects.exclude(
        status='Cancelled'
    ).aggregate(
        total=Sum('total_amount')
    )['total'] or 0

    return JsonResponse({
        'success': True,
        'total_users': total_users,
        'total_sellers': total_sellers,
        'total_orders': total_orders,
        'total_revenue': float(total_revenue)
    })
# =========================================
# ADMIN — GET SELLER APPLICATIONS
# =========================================

@login_required(login_url='/customer/pages/login.html')
@require_GET
def get_admin_sellers(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    sellers = User.objects.filter(
        profile__role='seller'
    ).select_related(
        'profile'
    ).order_by('-date_joined')

    seller_list = []

    for seller in sellers:

        business = BusinessProfile.objects.filter(
            user=seller
        ).first()

        seller_profile = SellerProfile.objects.filter(
            user=seller
        ).first()

        status = seller.profile.seller_status

        seller_list.append({
            'id': seller.id,
            'seller_name': (
                seller_profile.full_name
                if seller_profile and seller_profile.full_name
                else seller.get_full_name() or seller.username
            ),
            'business_name': (
                business.business_name
                if business else 'Not provided'
            ),
            'email': (
                seller_profile.public_email
                if seller_profile and seller_profile.public_email
                else seller.email
            ),
            'phone': (
                seller_profile.public_phone
                if seller_profile and seller_profile.public_phone
                else seller.profile.phone or ''
            ),
            'status': status,
            'joined_date': seller.date_joined.strftime('%d %b %Y'),
        })

    return JsonResponse({
        'success': True,
        'sellers': seller_list,
        'total_sellers': len(seller_list),
        'pending_sellers': sum(
            1 for seller in seller_list
            if seller['status'] == 'pending'
        ),
        'approved_sellers': sum(
            1 for seller in seller_list
            if seller['status'] == 'approved'
        ),
        'rejected_sellers': sum(
            1 for seller in seller_list
            if seller['status'] == 'rejected'
        )
    })
# =========================================
# ADMIN — UPDATE SELLER APPLICATION STATUS
# =========================================

@login_required(login_url='/customer/pages/login.html')
@require_POST
def update_seller_application_status(request, seller_id):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    try:
        data = json.loads(request.body)
        status = data.get('status')

        if status not in ['approved', 'rejected']:
            return JsonResponse({
                'success': False,
                'message': 'Invalid seller status.'
            }, status=400)

        seller = get_object_or_404(
            User,
            id=seller_id,
            profile__role='seller'
        )

        seller.profile.seller_status = status
        seller.profile.save(update_fields=['seller_status'])

        return JsonResponse({
            'success': True,
            'message': f'Seller application {status}.',
            'status': status
        })

    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid request data.'
        }, status=400)
@login_required
@require_GET
def get_admin_customers(request):

    # Only admin can access
    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    customers = User.objects.filter(
        profile__role='customer'
    ).select_related('profile').order_by('-date_joined')

    customer_list = []

    for customer in customers:

        customer_name = (
            customer.get_full_name()
            or customer.username
        )

        customer_list.append({
            'id': customer.id,
            'name': customer_name,
            'email': customer.email,
            'phone': customer.profile.phone or '',
            'registered_date': customer.date_joined.strftime('%d %b %Y'),
            'is_active': customer.is_active,
            'status': 'active' if customer.is_active else 'inactive'
        })

    return JsonResponse({
        'success': True,
        'customers': customer_list,
        'total_customers': len(customer_list),
        'active_customers': sum(
            1 for customer in customer_list
            if customer['is_active']
        ),
        'inactive_customers': sum(
            1 for customer in customer_list
            if not customer['is_active']
        )
    })
@login_required
@require_POST
def update_admin_customer_status(request, customer_id):

    # Only admin can access
    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    try:
        data = json.loads(request.body)
        is_active = data.get('is_active')

        if not isinstance(is_active, bool):
            return JsonResponse({
                'success': False,
                'message': 'Invalid customer status.'
            }, status=400)

    except (json.JSONDecodeError, TypeError):
        return JsonResponse({
            'success': False,
            'message': 'Invalid request data.'
        }, status=400)

    customer = get_object_or_404(
        User,
        id=customer_id,
        profile__role='customer'
    )

    customer.is_active = is_active
    customer.save(update_fields=['is_active'])

    return JsonResponse({
        'success': True,
        'message': (
            'Customer activated successfully.'
            if is_active
            else 'Customer deactivated successfully.'
        ),
        'is_active': customer.is_active
    })



@require_GET
def get_admin_orders(request):

    # Check login
    if not request.user.is_authenticated:
        return JsonResponse({
            'success': False,
            'message': 'Please login as admin.'
        }, status=401)

    # Check admin role
    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    # Fetch all orders
    orders = (
        Order.objects
        .select_related('customer')
        .prefetch_related(
            'items__product',
            'items__seller__business_profile'
        )
        .order_by('-created_at')
    )

    order_list = []

    for order in orders:

        items = order.items.all()

        product_names = [
            item.product.name for item in items
        ]

        seller_names = []

        for item in items:
            seller = item.seller

            if hasattr(seller, 'business_profile'):
                seller_name = seller.business_profile.business_name
            else:
                seller_name = (
                    seller.get_full_name() or seller.username
                )

            if seller_name not in seller_names:
                seller_names.append(seller_name)

        total_quantity = sum(
            item.quantity for item in items
        )

        customer = order.customer

        order_list.append({
            'id': order.id,
            'order_number': order.order_number,

            'customer_name': (
                customer.get_full_name()
                or customer.username
            ),

            'customer_email': customer.email,

            'customer_phone': (
                customer.profile.phone
                if hasattr(customer, 'profile')
                else ''
            ),

            'products': product_names,
            'product_names': ', '.join(product_names),
            'seller_name': ', '.join(seller_names) or '—',
            'quantity': total_quantity,
            'amount': str(order.total_amount),
            'payment_method': order.payment_method,
            'payment_status': order.payment_status,
            'status': order.status,
            'shipping_address': order.shipping_address,

            'order_date': order.created_at.strftime('%d %b %Y'),

            'order_datetime': order.created_at.strftime(
                '%d %b %Y, %I:%M %p'
            )
        })

    return JsonResponse({
        'success': True,
        'orders': order_list,
        'total_orders': len(order_list),

        'new_orders': sum(
            1 for order in order_list
            if order['status'] == 'New'
        ),

        'shipped_orders': sum(
            1 for order in order_list
            if order['status'] == 'Shipped'
        ),

        'delivered_orders': sum(
            1 for order in order_list
            if order['status'] == 'Delivered'
        )
    })

@login_required
@require_POST
def update_admin_order_status(request, order_id):

    # Only admin can update order status
    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    try:
        data = json.loads(request.body)
        new_status = data.get('status')

    except (json.JSONDecodeError, TypeError):
        return JsonResponse({
            'success': False,
            'message': 'Invalid request data.'
        }, status=400)

    # Validate order status
    allowed_statuses = [
        'New',
        'Accepted',
        'Processing',
        'Ready to Ship',
        'Shipped',
        'Delivered',
        'Cancelled'
    ]

    if new_status not in allowed_statuses:
        return JsonResponse({
            'success': False,
            'message': 'Invalid order status.'
        }, status=400)

    order = get_object_or_404(Order, id=order_id)

    # Update main order
    order.status = new_status
    order.save(update_fields=['status', 'updated_at'])

    # Update all related order items
    order.items.update(status=new_status)

    return JsonResponse({
        'success': True,
        'message': 'Order status updated successfully.',
        'order_id': order.id,
        'status': order.status
    })

@login_required
@require_GET
def get_admin_businesses(request):

    # Admin access check
    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    businesses = (
        BusinessProfile.objects
        .select_related('user')
        .order_by('-created_at')
    )

    business_list = []

    for business in businesses:

        seller = business.user

        # Seller personal details
        seller_name = (
            seller.get_full_name()
            or seller.username
        )

        if hasattr(seller, 'seller_profile'):
            seller_name = (
                seller.seller_profile.full_name
                or seller_name
            )

        # Seller approval status
        seller_status = 'pending'

        if hasattr(seller, 'profile'):
            seller_status = seller.profile.seller_status

        # Compliance details
        gst_status = 'no'
        fssai_status = 'na'
        compliance_status = 'pending'

        if hasattr(seller, 'seller_compliance'):
            compliance = seller.seller_compliance
            gst_status = compliance.gst_status
            fssai_status = compliance.fssai_status
            compliance_status = compliance.compliance_status

        business_list.append({
            'id': business.id,
            'seller_id': seller.id,
            'business_name': business.business_name,
            'owner': seller_name,
            'category': business.business_category or 'Not specified',
            'email': business.business_email or seller.email,
            'phone': business.business_phone or '',
            'location': business.business_city or '',
            'address': business.business_address or '',
            'gst_status': gst_status,
            'fssai_status': fssai_status,
            'compliance_status': compliance_status,
            'status': seller_status,
            'created_at': business.created_at.strftime('%d %b %Y'),
        })

    return JsonResponse({
        'success': True,
        'businesses': business_list,
        'total_businesses': len(business_list),
        'pending_businesses': sum(
            1 for b in business_list if b['status'] == 'pending'
        ),
        'approved_businesses': sum(
            1 for b in business_list if b['status'] == 'approved'
        ),
        'rejected_businesses': sum(
            1 for b in business_list if b['status'] == 'rejected'
        ),
    })

@login_required
@require_POST
def update_admin_business_status(request, business_id):

    # Admin access check
    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    try:
        data = json.loads(request.body)
        new_status = data.get('status')

    except (json.JSONDecodeError, TypeError):
        return JsonResponse({
            'success': False,
            'message': 'Invalid request data.'
        }, status=400)

    if new_status not in ['approved', 'rejected']:
        return JsonResponse({
            'success': False,
            'message': 'Invalid business status.'
        }, status=400)

    business = get_object_or_404(
        BusinessProfile.objects.select_related('user'),
        id=business_id
    )

    seller = business.user

    if not hasattr(seller, 'profile') or seller.profile.role != 'seller':
        return JsonResponse({
            'success': False,
            'message': 'Seller profile not found.'
        }, status=404)

    seller.profile.seller_status = new_status
    seller.profile.save(update_fields=['seller_status'])

    return JsonResponse({
        'success': True,
        'message': f'Business {new_status} successfully.',
        'status': new_status
    })

@login_required
@require_GET
def get_admin_categories(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    categories = Category.objects.all().order_by('name')

    category_list = []

    for category in categories:
        category_list.append({
            'id': category.id,
            'name': category.name,
            'description': category.description,
            'is_active': category.is_active,
        })

    total = len(category_list)
    active = sum(1 for c in category_list if c['is_active'])

    return JsonResponse({
        'success': True,
        'categories': category_list,
        'total_categories': total,
        'active_categories': active,
        'inactive_categories': total - active,
    })

@login_required
@require_POST
def save_admin_category(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    try:
        data = json.loads(request.body)

        category_id = data.get('id')
        name = data.get('name', '').strip()
        description = data.get('description', '').strip()

        if not name:
            return JsonResponse({
                'success': False,
                'message': 'Category name is required.'
            }, status=400)

        if category_id:
            category = get_object_or_404(Category, id=category_id)
            category.name = name
            category.description = description
            category.save()
            message = 'Category updated successfully.'

        else:
            if Category.objects.filter(name__iexact=name).exists():
                return JsonResponse({
                    'success': False,
                    'message': 'Category already exists.'
                }, status=400)

            category = Category.objects.create(
                name=name,
                description=description
            )
            message = 'Category added successfully.'

        return JsonResponse({
            'success': True,
            'message': message,
            'category': {
                'id': category.id,
                'name': category.name,
                'description': category.description,
                'is_active': category.is_active
            }
        })

    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid request data.'
        }, status=400)

@login_required
@require_POST
def update_admin_category_status(request, category_id):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    try:
        data = json.loads(request.body)
        is_active = data.get('is_active')

        if not isinstance(is_active, bool):
            return JsonResponse({
                'success': False,
                'message': 'Invalid category status.'
            }, status=400)

    except (json.JSONDecodeError, TypeError):
        return JsonResponse({
            'success': False,
            'message': 'Invalid request data.'
        }, status=400)

    category = get_object_or_404(Category, id=category_id)
    category.is_active = is_active
    category.save(update_fields=['is_active'])

    return JsonResponse({
        'success': True,
        'message': 'Category status updated successfully.',
        'is_active': category.is_active
    })
# ==========================================
# ADMIN — GET ALL CUSTOMER REVIEWS
# ==========================================

@login_required
@require_GET
def get_admin_reviews(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    reviews = Review.objects.select_related(
        'customer',
        'product'
    ).order_by('-created_at')

    review_list = []

    for review in reviews:

        review_list.append({
            'id': review.id,
            'customer': (
                review.customer.get_full_name()
                or review.customer.username
            ),
            'product': review.product.name,
            'rating': review.rating,
            'comment': review.comment,
            'date': review.created_at.strftime('%d %b %Y'),
            'is_visible': review.is_visible,
            'is_flagged': review.is_flagged,
            'status': (
                'flagged' if review.is_flagged
                else 'visible' if review.is_visible
                else 'hidden'
            )
        })

    total = len(review_list)

    average = (
        sum(r['rating'] for r in review_list) / total
        if total else 0
    )

    positive = sum(
        1 for r in review_list if r['rating'] >= 4
    )

    flagged = sum(
        1 for r in review_list if r['is_flagged']
    )

    return JsonResponse({
        'success': True,
        'reviews': review_list,
        'total_reviews': total,
        'average_rating': round(average, 1),
        'positive_reviews': positive,
        'flagged_reviews': flagged
    })
# ==========================================
# ADMIN — MODERATE CUSTOMER REVIEWS
# ==========================================

@login_required
@require_POST
def update_admin_review_status(request, review_id):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    try:
        data = json.loads(request.body)
        action = data.get('action')

    except (json.JSONDecodeError, TypeError):
        return JsonResponse({
            'success': False,
            'message': 'Invalid request.'
        }, status=400)

    review = get_object_or_404(Review, id=review_id)

    if action == 'hide':
        review.is_visible = False

    elif action == 'show':
        review.is_visible = True

    elif action == 'flag':
        review.is_flagged = True

    elif action == 'unflag':
        review.is_flagged = False

    else:
        return JsonResponse({
            'success': False,
            'message': 'Invalid action.'
        }, status=400)

    review.save()

    return JsonResponse({
        'success': True,
        'message': 'Review updated successfully.',
        'is_visible': review.is_visible,
        'is_flagged': review.is_flagged
    })

# ==========================================
# ADMIN — GET ALL COMPLAINTS
# ==========================================

@login_required
@require_GET
def get_admin_complaints(request):

    if (
        not hasattr(request.user, 'profile')
        or request.user.profile.role != 'admin'
    ):
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    complaints = Complaint.objects.select_related(
        'reported_by',
        'order'
    ).order_by('-created_at')

    complaint_list = []

    for complaint in complaints:

        complaint_list.append({
            'id': complaint.id,
            'reported_by': (
                complaint.reported_by.get_full_name()
                or complaint.reported_by.username
            ),
            'subject': complaint.subject,
            'type': complaint.complaint_type,
            'description': complaint.description,
            'order_number': (
                complaint.order.order_number
                if complaint.order else ''
            ),
            'date': complaint.created_at.strftime('%d %b %Y'),
            'status': complaint.status,
            'admin_notes': complaint.admin_notes,
        })

    return JsonResponse({
        'success': True,
        'complaints': complaint_list,
        'total_complaints': len(complaint_list),
        'pending_complaints': sum(
            1 for c in complaint_list
            if c['status'] == 'Pending'
        ),
        'under_review_complaints': sum(
            1 for c in complaint_list
            if c['status'] == 'Under Review'
        ),
        'resolved_complaints': sum(
            1 for c in complaint_list
            if c['status'] == 'Resolved'
        )
    })
@login_required
@require_POST
def update_admin_complaint(request, complaint_id):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'admin':
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    try:
        data = json.loads(request.body)

        status = data.get('status')
        admin_notes = data.get('admin_notes')

        valid_statuses = ['Pending', 'Under Review', 'Resolved']

        if status not in valid_statuses:
            return JsonResponse({
                'success': False,
                'message': 'Invalid complaint status.'
            }, status=400)

        complaint = get_object_or_404(Complaint, id=complaint_id)

        complaint.status = status

        if admin_notes is not None:
            complaint.admin_notes = admin_notes.strip()

        complaint.save()

        return JsonResponse({
            'success': True,
            'message': 'Complaint updated successfully.'
        })

    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid request data.'
        }, status=400)

@login_required
@require_GET
def get_admin_analytics(request):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'admin':
        return JsonResponse({
            'success': False,
            'message': 'Admin access required.'
        }, status=403)

    period = request.GET.get('period', 'all')

    today = timezone.localdate()
    start_date = None

    if period == 'month':
        start_date = today.replace(day=1)

    elif period == 'week':
        start_date = today - timedelta(days=today.weekday())

    elif period != 'all':
        return JsonResponse({
            'success': False,
            'message': 'Invalid analytics period.'
        }, status=400)

    orders = Order.objects.all()

    if start_date:
        orders = orders.filter(created_at__date__gte=start_date)

    # MAIN STATISTICS

    total_revenue = orders.aggregate(
        total=Sum('total_amount')
    )['total'] or 0

    total_orders = orders.count()

    customers = User.objects.filter(profile__role='customer')

    if start_date:
        customers = customers.filter(date_joined__date__gte=start_date)

    total_customers = customers.count()

    businesses = BusinessProfile.objects.all()

    if start_date:
        businesses = businesses.filter(created_at__date__gte=start_date)

    total_businesses = businesses.count()

    # PRODUCT STATISTICS

    approved_products = Product.objects.filter(
        status='approved',
        is_active=True
    ).count()

    pending_products = Product.objects.filter(
        status='pending'
    ).count()

    # BUSINESS STATISTICS

    approved_businesses = UserProfile.objects.filter(
        role='seller',
        seller_status='approved'
    ).count()

    pending_businesses = UserProfile.objects.filter(
        role='seller',
        seller_status='pending'
    ).count()

    # COMPLAINT STATISTICS

    resolved_complaints = Complaint.objects.filter(
        status='Resolved'
    ).count()

    pending_complaints = Complaint.objects.filter(
        status='Pending'
    ).count()

    # REVENUE CHART

    # REVENUE CHART
    # Group dates in Python to avoid database timezone issues.

    revenue_rows = orders.values_list(
        'created_at',
        'total_amount'
    ).order_by('created_at')

    revenue_groups = {}

    for created_at, amount in revenue_rows:

        order_date = timezone.localtime(created_at).date()

        if period == 'week':
            key = order_date.strftime('%a')

        elif period == 'month':
            week_number = ((order_date.day - 1) // 7) + 1
            key = f'Week {week_number}'

        else:
            key = order_date.strftime('%Y-%m')

        revenue_groups[key] = (
            revenue_groups.get(key, 0) + float(amount or 0)
        )

    revenue_labels = list(revenue_groups.keys())
    revenue_values = list(revenue_groups.values())

    # ORDER STATUS DISTRIBUTION

    order_statuses = {}

    for status, label in Order.STATUS_CHOICES:
        order_statuses[label] = orders.filter(
            status=status
        ).count()

    # BUSINESS PERFORMANCE

    order_items = OrderItem.objects.filter(
        order__in=orders
    )

    business_data = order_items.values(
        'seller_id'
    ).annotate(
        order_count=Count('order', distinct=True),
        revenue=Sum('subtotal')
    ).order_by('-revenue')[:10]

    business_list = []

    for item in business_data:

        business_profile = BusinessProfile.objects.filter(
            user_id=item['seller_id']
        ).first()

        seller = User.objects.filter(
            id=item['seller_id']
        ).first()

        business_list.append({
            'name': (
                business_profile.business_name
                if business_profile
                else seller.username if seller else 'Unknown'
            ),
            'orders': item['order_count'],
            'revenue': float(item['revenue'] or 0)
        })

    return JsonResponse({
        'success': True,
        'period': period,

        'revenue': float(total_revenue),
        'orders': total_orders,
        'customers': total_customers,
        'businessCount': total_businesses,

        'approvedProducts': approved_products,
        'pendingProducts': pending_products,

        'approvedBusinesses': approved_businesses,
        'pendingBusinesses': pending_businesses,

        'resolvedComplaints': resolved_complaints,
        'pendingComplaints': pending_complaints,

        'revenueLabels': revenue_labels,
        'revenueValues': revenue_values,

        'orderStatuses': order_statuses,
        'businesses': business_list
    })

@login_required
@require_GET
@ensure_csrf_cookie
def get_admin_settings(request):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'admin':
        return JsonResponse({'success': False, 'message': 'Admin access required.'}, status=403)

    settings, created = AdminSettings.objects.get_or_create(user=request.user)

    return JsonResponse({
        'success': True,

        'profile': {
            'name': request.user.get_full_name(),
            'email': request.user.email,
            'phone': request.user.profile.phone or ''
        },

        'notifications': {
            'sellerNotifications': settings.seller_notifications,
            'customerNotifications': settings.customer_notifications,
            'orderNotifications': settings.order_notifications,
            'complaintNotifications': settings.complaint_notifications,
            'platformNotifications': settings.platform_notifications
        },

        'platform': {
            'name': settings.platform_name,
            'email': settings.support_email,
            'description': settings.platform_description
        },

        'preferences': {
            'language': settings.language,
            'timezone': settings.timezone,
            'compactView': settings.compact_view
        }
    })
@login_required
@require_POST
def save_admin_settings(request):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'admin':
        return JsonResponse({'success': False, 'message': 'Admin access required.'}, status=403)

    try:
        data = json.loads(request.body)
        section = data.get('section')

        if section == 'profile':

            name = data.get('name', '').strip()
            email = data.get('email', '').strip()
            phone = data.get('phone', '').strip()

            if not name or not email:
                return JsonResponse({'success': False, 'message': 'Name and email are required.'}, status=400)

            if User.objects.exclude(pk=request.user.pk).filter(email__iexact=email).exists():
                return JsonResponse({'success': False, 'message': 'This email is already in use.'}, status=400)

            name_parts = name.split(maxsplit=1)

            request.user.first_name = name_parts[0]
            request.user.last_name = name_parts[1] if len(name_parts) > 1 else ''
            request.user.email = email
            request.user.save()

            request.user.profile.phone = phone
            request.user.profile.save()

        elif section == 'notifications':

            settings, created = AdminSettings.objects.get_or_create(user=request.user)

            fields = {
                'sellerNotifications': 'seller_notifications',
                'customerNotifications': 'customer_notifications',
                'orderNotifications': 'order_notifications',
                'complaintNotifications': 'complaint_notifications',
                'platformNotifications': 'platform_notifications'
            }

            for key, field in fields.items():
                if key in data:
                    if not isinstance(data[key], bool):
                        return JsonResponse({'success': False, 'message': f'Invalid value for {key}.'}, status=400)
                    setattr(settings, field, data[key])

            settings.save()

        elif section == 'platform':

            settings, created = AdminSettings.objects.get_or_create(user=request.user)

            name = data.get('name', '').strip()
            email = data.get('email', '').strip()

            if not name or not email:
                return JsonResponse({'success': False, 'message': 'Platform name and support email are required.'}, status=400)

            settings.platform_name = name
            settings.support_email = email
            settings.platform_description = data.get('description', '').strip()
            settings.save()

        elif section == 'preferences':

            settings, created = AdminSettings.objects.get_or_create(user=request.user)

            language = data.get('language', 'English')
            timezone_value = data.get('timezone', 'Asia/Kolkata')

            if language not in ['English', 'Hindi', 'Marathi']:
                return JsonResponse({'success': False, 'message': 'Invalid language.'}, status=400)

            if timezone_value not in ['Asia/Kolkata', 'UTC']:
                return JsonResponse({'success': False, 'message': 'Invalid timezone.'}, status=400)

            settings.language = language
            settings.timezone = timezone_value
            settings.compact_view = bool(data.get('compactView', False))
            settings.save()

        else:
            return JsonResponse({'success': False, 'message': 'Invalid settings section.'}, status=400)

        return JsonResponse({
            'success': True,
            'message': 'Settings saved successfully.'
        })

    except json.JSONDecodeError:
        return JsonResponse({'success': False, 'message': 'Invalid request data.'}, status=400)
@login_required
@require_POST
def change_admin_password(request):

    if not hasattr(request.user, 'profile') or request.user.profile.role != 'admin':
        return JsonResponse({'success': False, 'message': 'Admin access required.'}, status=403)

    try:
        data = json.loads(request.body)

        current_password = data.get('currentPassword', '')
        new_password = data.get('newPassword', '')
        confirm_password = data.get('confirmPassword', '')

        if not request.user.check_password(current_password):
            return JsonResponse({'success': False, 'message': 'Current password is incorrect.'}, status=400)

        if len(new_password) < 8:
            return JsonResponse({'success': False, 'message': 'Password must contain at least 8 characters.'}, status=400)

        if new_password != confirm_password:
            return JsonResponse({'success': False, 'message': 'New passwords do not match.'}, status=400)

        if current_password == new_password:
            return JsonResponse({'success': False, 'message': 'Choose a different password.'}, status=400)

        request.user.set_password(new_password)
        request.user.save()

        update_session_auth_hash(request, request.user)

        return JsonResponse({
            'success': True,
            'message': 'Password updated successfully.'
        })

    except json.JSONDecodeError:
        return JsonResponse({'success': False, 'message': 'Invalid request data.'}, status=400)