from rest_framework import serializers
from .models import Component, Vehicle, VehicleIssue, Payment


class ComponentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Component
        fields = '__all__'


class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = '__all__'


class VehicleIssueSerializer(serializers.ModelSerializer):
    component_cost = serializers.SerializerMethodField()
    total_cost = serializers.SerializerMethodField()

    class Meta:
        model = VehicleIssue
        fields = '__all__'

    def get_component_cost(self, obj):
        return obj.component_cost()

    def get_total_cost(self, obj):
        return obj.total_cost()


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'