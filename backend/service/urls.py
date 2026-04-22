from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ComponentViewSet,
    VehicleViewSet,
    VehicleIssueViewSet,
    PaymentViewSet,
    vehicle_bill,
    simulate_payment,
    revenue_summary,
)

router = DefaultRouter()
router.register('components', ComponentViewSet)
router.register('vehicles', VehicleViewSet)
router.register('issues', VehicleIssueViewSet)
router.register('payments', PaymentViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('vehicles/<int:vehicle_id>/bill/', vehicle_bill),
    path('vehicles/<int:vehicle_id>/pay/', simulate_payment),
    path('revenue-summary/', revenue_summary),
]