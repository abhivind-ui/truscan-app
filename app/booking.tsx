import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from './context/AuthContext';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  icon: string;
}

export default function Booking() {
  const { token } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();
  const preSelectedServiceId = params.serviceId as string;

  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<string | null>(
    preSelectedServiceId || null
  );
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    loadServices();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      loadAvailableSlots();
    }
  }, [selectedDate]);

  const loadServices = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/services`);
      setServices(response.data);
    } catch (error) {
      console.error('Error loading services:', error);
    }
  };

  const loadAvailableSlots = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/api/appointments/availability?date=${selectedDate}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAvailableSlots(response.data.available_slots);
    } catch (error) {
      console.error('Error loading slots:', error);
    }
  };

  const handleBookAppointment = async () => {
    if (!selectedService || !selectedDate || !selectedTime) {
      Alert.alert('Error', 'Please complete all required fields');
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${API_URL}/api/appointments`,
        {
          service_id: selectedService,
          date: selectedDate,
          time: selectedTime,
          notes: notes,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', 'Appointment booked successfully!', [
        {
          text: 'OK',
          onPress: () => router.push('/(tabs)/appointments'),
        },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Failed to book appointment'
      );
    } finally {
      setLoading(false);
    }
  };

  const getIconName = (icon: string): any => {
    const iconMap: any = {
      baby: 'baby',
      body: 'body',
      medical: 'medical',
      heart: 'heart',
    };
    return iconMap[icon] || 'medical';
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 60); // 60 days from now
    return maxDate.toISOString().split('T')[0];
  };

  const renderStep1 = () => (
    <>
      <Text style={styles.stepTitle}>Select Service</Text>
      <Text style={styles.stepDescription}>
        Choose the type of ultrasound service you need
      </Text>

      <ScrollView style={styles.servicesList}>
        {services.map((service) => (
          <TouchableOpacity
            key={service.id}
            style={[
              styles.serviceItem,
              selectedService === service.id && styles.serviceItemSelected,
            ]}
            onPress={() => {
              setSelectedService(service.id);
              setStep(2);
            }}
          >
            <View style={styles.serviceIcon}>
              <Ionicons
                name={getIconName(service.icon)}
                size={32}
                color={selectedService === service.id ? '#4F46E5' : '#6B7280'}
              />
            </View>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceTitle}>{service.name}</Text>
              <Text style={styles.serviceDescription}>{service.description}</Text>
              <Text style={styles.serviceDuration}>{service.duration} minutes</Text>
            </View>
            {selectedService === service.id && (
              <Ionicons name="checkmark-circle" size={24} color="#4F46E5" />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </>
  );

  const renderStep2 = () => (
    <>
      <Text style={styles.stepTitle}>Select Date</Text>
      <Text style={styles.stepDescription}>Choose your preferred appointment date</Text>

      <Calendar
        minDate={getMinDate()}
        maxDate={getMaxDate()}
        onDayPress={(day) => {
          setSelectedDate(day.dateString);
          setSelectedTime('');
          setStep(3);
        }}
        markedDates={{
          [selectedDate]: {
            selected: true,
            selectedColor: '#4F46E5',
          },
        }}
        theme={{
          selectedDayBackgroundColor: '#4F46E5',
          todayTextColor: '#4F46E5',
          arrowColor: '#4F46E5',
          textDayFontWeight: '500',
          textMonthFontWeight: 'bold',
          textDayHeaderFontWeight: '600',
        }}
      />

      {selectedDate && (
        <View style={styles.selectedInfo}>
          <Ionicons name="calendar" size={20} color="#4F46E5" />
          <Text style={styles.selectedInfoText}>Selected: {selectedDate}</Text>
        </View>
      )}
    </>
  );

  const renderStep3 = () => (
    <>
      <Text style={styles.stepTitle}>Select Time</Text>
      <Text style={styles.stepDescription}>Choose an available time slot</Text>

      {availableSlots.length === 0 ? (
        <View style={styles.noSlotsContainer}>
          <Ionicons name="time-outline" size={48} color="#D1D5DB" />
          <Text style={styles.noSlotsText}>No slots available for this date</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              setSelectedDate('');
              setStep(2);
            }}
          >
            <Text style={styles.backButtonText}>Choose Another Date</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView style={styles.timeSlotsList}>
            <View style={styles.timeSlotsGrid}>
              {availableSlots.map((slot) => (
                <TouchableOpacity
                  key={slot}
                  style={[
                    styles.timeSlot,
                    selectedTime === slot && styles.timeSlotSelected,
                  ]}
                  onPress={() => {
                    setSelectedTime(slot);
                    setStep(4);
                  }}
                >
                  <Ionicons
                    name="time-outline"
                    size={20}
                    color={selectedTime === slot ? '#FFFFFF' : '#4F46E5'}
                  />
                  <Text
                    style={[
                      styles.timeSlotText,
                      selectedTime === slot && styles.timeSlotTextSelected,
                    ]}
                  >
                    {slot}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {selectedTime && (
            <View style={styles.selectedInfo}>
              <Ionicons name="time" size={20} color="#4F46E5" />
              <Text style={styles.selectedInfoText}>Selected: {selectedTime}</Text>
            </View>
          )}
        </>
      )}
    </>
  );

  const renderStep4 = () => {
    const selectedServiceData = services.find((s) => s.id === selectedService);

    return (
      <>
        <Text style={styles.stepTitle}>Confirm Booking</Text>
        <Text style={styles.stepDescription}>Review and confirm your appointment</Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Ionicons name="medical" size={20} color="#4F46E5" />
            <Text style={styles.summaryLabel}>Service:</Text>
            <Text style={styles.summaryValue}>{selectedServiceData?.name}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Ionicons name="calendar" size={20} color="#4F46E5" />
            <Text style={styles.summaryLabel}>Date:</Text>
            <Text style={styles.summaryValue}>{selectedDate}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Ionicons name="time" size={20} color="#4F46E5" />
            <Text style={styles.summaryLabel}>Time:</Text>
            <Text style={styles.summaryValue}>{selectedTime}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Ionicons name="hourglass" size={20} color="#4F46E5" />
            <Text style={styles.summaryLabel}>Duration:</Text>
            <Text style={styles.summaryValue}>{selectedServiceData?.duration} mins</Text>
          </View>
        </View>

        <View style={styles.notesSection}>
          <Text style={styles.notesLabel}>Additional Notes (Optional)</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Any special requirements or notes..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          style={[styles.confirmButton, loading && styles.confirmButtonDisabled]}
          onPress={handleBookAppointment}
          disabled={loading}
        >
          <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
          <Text style={styles.confirmButtonText}>
            {loading ? 'Booking...' : 'Confirm Booking'}
          </Text>
        </TouchableOpacity>
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerBackButton}
            onPress={() => {
              if (step > 1) {
                setStep(step - 1);
              } else {
                router.back();
              }
            }}
          >
            <Ionicons name="arrow-back" size={24} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Book Appointment</Text>
          <View style={styles.headerRight}>
            <Text style={styles.stepIndicator}>Step {step}/4</Text>
          </View>
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(step / 4) * 100}%` }]} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerBackButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerRight: {
    width: 40,
  },
  stepIndicator: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4F46E5',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E7EB',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4F46E5',
  },
  content: {
    padding: 24,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
  },
  servicesList: {
    flex: 1,
  },
  serviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  serviceItemSelected: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  serviceIcon: {
    width: 56,
    height: 56,
    backgroundColor: '#F3F4F6',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  serviceDuration: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  selectedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    gap: 8,
  },
  selectedInfoText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4F46E5',
  },
  timeSlotsList: {
    maxHeight: 400,
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  timeSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    gap: 6,
    minWidth: 110,
  },
  timeSlotSelected: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  timeSlotText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4F46E5',
  },
  timeSlotTextSelected: {
    color: '#FFFFFF',
  },
  noSlotsContainer: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  noSlotsText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#4F46E5',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
    width: 80,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  notesSection: {
    marginBottom: 24,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  notesInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    color: '#1F2937',
    minHeight: 100,
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4F46E5',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmButtonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
