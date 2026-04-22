from django.db import models
from django.utils import timezone


class Component(models.Model):
    COMPONENT_TYPE_CHOICES = (
        ('new', 'New'),
        ('repair', 'Repair'),
    )

    name = models.CharField(max_length=150)
    component_type = models.CharField(max_length=20, choices=COMPONENT_TYPE_CHOICES)
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    repair_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    stock_quantity = models.PositiveIntegerField(default=0)
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Vehicle(models.Model):
    owner_name = models.CharField(max_length=150)
    vehicle_number = models.CharField(max_length=50, unique=True)
    vehicle_model = models.CharField(max_length=100)
    manufacturer = models.CharField(max_length=100)
    issue_description = models.TextField()
    status = models.CharField(
        max_length=30,
        choices=(
            ('pending', 'Pending'),
            ('in_progress', 'In Progress'),
            ('completed', 'Completed'),
        ),
        default='pending'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.vehicle_number


class VehicleIssue(models.Model):
    ISSUE_RESOLUTION_CHOICES = (
        ('new_component', 'New Component'),
        ('repair_service', 'Repair Service'),
    )

    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name='issues')
    title = models.CharField(max_length=150)
    description = models.TextField()
    resolution_type = models.CharField(max_length=30, choices=ISSUE_RESOLUTION_CHOICES)
    component = models.ForeignKey(Component, on_delete=models.SET_NULL, null=True, blank=True)
    labor_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    additional_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def component_cost(self):
        if not self.component:
            return 0
        if self.resolution_type == 'new_component':
            return self.component.purchase_price
        return self.component.repair_price

    def total_cost(self):
        return float(self.component_cost()) + float(self.labor_charge) + float(self.additional_charge)

    def __str__(self):
        return f"{self.vehicle.vehicle_number} - {self.title}"


class Payment(models.Model):
    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    paid_on = models.DateTimeField(default=timezone.now)
    payment_status = models.CharField(
        max_length=20,
        choices=(
            ('pending', 'Pending'),
            ('paid', 'Paid'),
        ),
        default='paid'
    )

    def __str__(self):
        return f"{self.vehicle.vehicle_number} - {self.amount}"