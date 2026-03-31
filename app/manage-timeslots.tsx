import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface TimeSlot {
  time: string;
  status: 'available' | 'booked' | 'disabled';
}

export default function ManageTimeSlots() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState('');
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Set today's date by default
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
    loadTimeSlots(today);
  }, []);

  const loadTimeSlots = async (date: string) => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/api/admin/timeslots?date=${date}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTimeSlots(response.data.slots);
    } catch (error) {
      console.error('Error loading time slots:', error);
      Alert.alert('Error', 'Failed to load time slots');
    } finally {
      setLoading(false);
    }
  };

  const toggleSlot = async (timeSlot: string, currentStatus: string) => {
    if (currentStatus === 'booked') {
      Alert.alert(
        'Cannot Modify',
        'This time slot has an appointment booked. Cancel the appointment first.'
      );
      return;
    }

    const newStatus = currentStatus === 'disabled' ? 'enable' : 'disable';
    const action = newStatus === 'enable' ? 'enable' : 'disable';

    Alert.alert(
      `${action.charAt(0).toUpperCase() + action.slice(1)} Time Slot`,
      `Are you sure you want to ${action} ${timeSlot} on ${selectedDate}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action.charAt(0).toUpperCase() + action.slice(1),
          onPress: async () => {
            try {
              await axios.post(
                `${API_URL}/api/admin/timeslots/${action}?date=${selectedDate}&time_slot=${timeSlot}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
              );
              Alert.alert('Success', `Time slot ${action}d successfully`);
              loadTimeSlots(selectedDate);
            } catch (error: any) {
              Alert.alert(
                'Error',
                error.response?.data?.detail || `Failed to ${action} time slot`
              );
            }
          },
        },
      ]
    );
  };

  const bulkDisable = async (startTime: string, endTime: string) => {
    const slotsToDisable = timeSlots
      .filter(
        (slot) =>
          slot.time >= startTime &&
          slot.time <= endTime &&
          slot.status === 'available'
      )
      .map((slot) => slot.time);

    if (slotsToDisable.length === 0) {
      Alert.alert('No Slots', 'No available slots to disable in this range');
      return;
    }

    try {
      await axios.post(
        `${API_URL}/api/admin/timeslots/bulk-disable?date=${selectedDate}`,
        slotsToDisable,
        { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
      );
      Alert.alert('Success', `${slotsToDisable.length} time slots disabled`);
      loadTimeSlots(selectedDate);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Failed to disable time slots'
      );
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return '#10B981';
      case 'booked':
        return '#F59E0B';
      case 'disabled':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getStatusIcon = (status: string): any => {
    switch (status) {
      case 'available':
        return 'checkmark-circle';
      case 'booked':
        return 'calendar';
      case 'disabled':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  const getMinDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 90);
    return maxDate.toISOString().split('T')[0];
  };

  if (user?.role !== 'admin') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="lock-closed" size={64} color="#EF4444" />
          <Text style={styles.errorText}>Admin access required</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.title}>Manage Time Slots</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <Calendar
            minDate={getMinDate()}
            maxDate={getMaxDate()}
            onDayPress={(day) => {
              setSelectedDate(day.dateString);
              loadTimeSlots(day.dateString);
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
            }}
          />
        </View>

        {selectedDate && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Time Slots for {selectedDate}
              </Text>

              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendDot, { backgroundColor: '#10B981' }]}
                  />
                  <Text style={styles.legendText}>Available</Text>
                </View>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendDot, { backgroundColor: '#F59E0B' }]}
                  />
                  <Text style={styles.legendText}>Booked</Text>
                </View>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendDot, { backgroundColor: '#EF4444' }]}
                  />
                  <Text style={styles.legendText}>Disabled</Text>
                </View>
              </View>

              {loading ? (
                <Text style={styles.loadingText}>Loading slots...</Text>
              ) : (
                <View style={styles.slotsContainer}>
                  {timeSlots.map((slot) => (
                    <TouchableOpacity
                      key={slot.time}
                      style={[
                        styles.slotCard,
                        {
                          borderColor: getStatusColor(slot.status),
                          backgroundColor:
                            slot.status === 'disabled'
                              ? '#FEE2E2'
                              : slot.status === 'booked'
                              ? '#FEF3C7'
                              : '#D1FAE5',
                        },
                      ]}
                      onPress={() => toggleSlot(slot.time, slot.status)}
                      disabled={slot.status === 'booked'}
                    >
                      <Ionicons
                        name={getStatusIcon(slot.status)}
                        size={24}
                        color={getStatusColor(slot.status)}
                      />
                      <Text style={styles.slotTime}>{slot.time}</Text>
                      <Text
                        style={[
                          styles.slotStatus,
                          { color: getStatusColor(slot.status) },
                        ]}
                      >
                        {slot.status.charAt(0).toUpperCase() +
                          slot.status.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>

              <TouchableOpacity
                style={styles.quickActionButton}
                onPress={() => bulkDisable('12:00', '13:00')}
              >
                <Ionicons name="restaurant" size={20} color="#FFFFFF" />
                <Text style={styles.quickActionText}>
                  Block Lunch (12:00 - 13:00)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickActionButton}
                onPress={() => bulkDisable('09:00', '18:00')}
              >
                <Ionicons name="close-circle" size={20} color="#FFFFFF" />
                <Text style={styles.quickActionText}>Disable All Slots</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerRight: {
    width: 40,
  },
  content: {
    padding: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#6B7280',
  },
  loadingText: {
    textAlign: 'center',
    color: '#6B7280',
    paddingVertical: 20,
  },
  slotsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  slotCard: {
    width: '30%',
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
  },
  slotTime: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 4,
  },
  slotStatus: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 12,
    gap: 8,
  },
  quickActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    color: '#6B7280',
    marginTop: 16,
  },
});
