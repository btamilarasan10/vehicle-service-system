from django.db.models import Sum
from django.db.models.functions import TruncDay, TruncMonth, TruncYear
from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Component, Vehicle, VehicleIssue, Payment
from .serializers import (
    ComponentSerializer,
    VehicleSerializer,
    VehicleIssueSerializer,
    PaymentSerializer,
)


class ComponentViewSet(viewsets.ModelViewSet):
    queryset = Component.objects.all().order_by('-created_at')
    serializer_class = ComponentSerializer


class VehicleViewSet(viewsets.ModelViewSet):
    queryset = Vehicle.objects.all().order_by('-created_at')
    serializer_class = VehicleSerializer


class VehicleIssueViewSet(viewsets.ModelViewSet):
    queryset = VehicleIssue.objects.select_related('vehicle', 'component').all().order_by('-created_at')
    serializer_class = VehicleIssueSerializer


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.select_related('vehicle').all().order_by('-paid_on')
    serializer_class = PaymentSerializer


@api_view(['GET'])
def vehicle_bill(request, vehicle_id):
    issues = VehicleIssue.objects.filter(vehicle_id=vehicle_id)
    total = sum(issue.total_cost() for issue in issues)

    data = {
        "vehicle_id": vehicle_id,
        "issue_count": issues.count(),
        "total_amount": total,
    }
    return Response(data)


@api_view(['POST'])
def simulate_payment(request, vehicle_id):
    issues = VehicleIssue.objects.filter(vehicle_id=vehicle_id)
    total = sum(issue.total_cost() for issue in issues)

    payment = Payment.objects.create(
        vehicle_id=vehicle_id,
        amount=total,
        payment_status='paid'
    )

    return Response({
        "message": "Payment simulated successfully",
        "payment_id": payment.id,
        "amount": payment.amount
    })


@api_view(['GET'])
def revenue_summary(request):
    daily = (
        Payment.objects
        .annotate(day=TruncDay('paid_on'))
        .values('day')
        .annotate(total=Sum('amount'))
        .order_by('day')
    )

    monthly = (
        Payment.objects
        .annotate(month=TruncMonth('paid_on'))
        .values('month')
        .annotate(total=Sum('amount'))
        .order_by('month')
    )

    yearly = (
        Payment.objects
        .annotate(year=TruncYear('paid_on'))
        .values('year')
        .annotate(total=Sum('amount'))
        .order_by('year')
    )

    return Response({
        "daily": list(daily),
        "monthly": list(monthly),
        "yearly": list(yearly),
    })