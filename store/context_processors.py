def seller_info(request):
    seller_name = "Seller"

    if request.user.is_authenticated:
        if (
            hasattr(request.user, 'profile')
            and request.user.profile.role == 'seller'
        ):
            seller = getattr(request.user, 'seller_profile', None)

            if seller and seller.full_name:
                seller_name = seller.full_name

    return {
        'seller_name': seller_name
    }