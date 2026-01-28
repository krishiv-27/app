import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import GlassCard from '../components/GlassCard';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

interface AnalysisResult {
  summary: string;
  impact_score: number;
  key_takeaways: string[];
}

export default function Index() {
  const [inputText, setInputText] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Backend URL - for web use /api (proxied), for native use direct URL
  const getBackendUrl = () => {
    if (Platform.OS === 'web') {
      // On web, use the same origin with /api prefix (will be proxied by ingress)
      return window.location.origin;
    }
    // On native (iOS/Android), use localhost or your deployment URL
    return 'http://localhost:8001';
  };

  const backendUrl = getBackendUrl();

  const analyzeText = async () => {
    if (!inputText.trim()) {
      setError('Please enter some legislative text to analyze');
      return;
    }

    Keyboard.dismiss();
    setLoading(true);
    setError('');
    setAnalysisResult(null);

    try {
      const response = await fetch(`${backendUrl}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: inputText }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Analysis failed');
      }

      const data = await response.json();
      setAnalysisResult(data);
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err instanceof Error ? err.message : 'Failed to analyze text. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setInputText('');
    setAnalysisResult(null);
    setError('');
  };

  const getImpactColor = (score: number) => {
    if (score <= 3) return '#4ADE80'; // Green
    if (score <= 6) return '#FBBF24'; // Yellow
    if (score <= 8) return '#FB923C'; // Orange
    return '#DC143C'; // Crimson Red
  };

  const getImpactLabel = (score: number) => {
    if (score <= 3) return 'Low Impact';
    if (score <= 6) return 'Moderate Impact';
    if (score <= 8) return 'High Impact';
    return 'Critical Impact';
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#002868', '#003B8E', '#1E3A8A']}
        style={styles.gradient}
      >
        <StatusBar style="light" />
        <SafeAreaView style={styles.safeArea}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardView}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              {/* Header with Stars */}
              <Animated.View 
                entering={FadeInDown.duration(600).delay(100)}
                style={styles.header}
              >
                <View style={styles.titleContainer}>
                  <View style={styles.starRow}>
                    <Ionicons name="star" size={16} color="#FFFFFF" />
                    <Ionicons name="star" size={16} color="#FFFFFF" style={styles.starSpacing} />
                    <Ionicons name="star" size={16} color="#FFFFFF" style={styles.starSpacing} />
                  </View>
                  <Text style={styles.title}>CivicBridge</Text>
                  <View style={styles.redStripe} />
                  <Text style={styles.subtitle}>AI-Driven Legislative Simplification</Text>
                  <View style={styles.starRow}>
                    <Ionicons name="star" size={16} color="#FFFFFF" />
                    <Ionicons name="star" size={16} color="#FFFFFF" style={styles.starSpacing} />
                    <Ionicons name="star" size={16} color="#FFFFFF" style={styles.starSpacing} />
                  </View>
                </View>
              </Animated.View>

              {/* Input Section */}
              {!analysisResult && (
                <Animated.View
                  entering={FadeInUp.duration(500).delay(300)}
                  style={styles.inputSection}
                >
                  <GlassCard style={styles.inputCard}>
                    <View style={styles.labelContainer}>
                      <Ionicons name="document-text-outline" size={20} color="#DC143C" />
                      <Text style={styles.label}>Legislative Text</Text>
                    </View>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Paste legislative text here..."
                      placeholderTextColor="rgba(255, 255, 255, 0.5)"
                      multiline
                      value={inputText}
                      onChangeText={setInputText}
                      textAlignVertical="top"
                    />
                    
                    {error ? (
                      <View style={styles.errorContainer}>
                        <Ionicons name="alert-circle" size={16} color="#DC143C" />
                        <Text style={styles.errorText}>{error}</Text>
                      </View>
                    ) : null}

                    <TouchableOpacity
                      style={[
                        styles.analyzeButton,
                        (!inputText.trim() || loading) && styles.analyzeButtonDisabled,
                      ]}
                      onPress={analyzeText}
                      disabled={!inputText.trim() || loading}
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <>
                          <Ionicons name="analytics" size={20} color="#FFFFFF" style={styles.buttonIcon} />
                          <Text style={styles.analyzeButtonText}>Analyze Legislation</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </GlassCard>
                </Animated.View>
              )}

              {/* Analysis Result */}
              {analysisResult && (
                <Animated.View
                  entering={FadeIn.duration(600)}
                  style={styles.resultSection}
                >
                  {/* Impact Score */}
                  <GlassCard style={styles.impactCard}>
                    <View style={styles.cardHeader}>
                      <Ionicons name="shield-checkmark" size={24} color="#DC143C" />
                      <Text style={styles.cardTitle}>Impact Assessment</Text>
                    </View>
                    <View style={styles.redDivider} />
                    <View style={styles.impactScoreContainer}>
                      <View style={[
                        styles.scoreCircle,
                        { borderColor: getImpactColor(analysisResult.impact_score) }
                      ]}>
                        <Text style={[
                          styles.scoreNumber,
                          { color: getImpactColor(analysisResult.impact_score) }
                        ]}>
                          {analysisResult.impact_score}
                        </Text>
                        <Text style={styles.scoreMax}>/10</Text>
                      </View>
                      <View style={[
                        styles.impactBadge,
                        { backgroundColor: getImpactColor(analysisResult.impact_score) + '20' }
                      ]}>
                        <Text style={[
                          styles.impactLabel,
                          { color: getImpactColor(analysisResult.impact_score) }
                        ]}>
                          {getImpactLabel(analysisResult.impact_score)}
                        </Text>
                      </View>
                    </View>
                  </GlassCard>

                  {/* Summary */}
                  <GlassCard style={styles.summaryCard}>
                    <View style={styles.cardHeader}>
                      <Ionicons name="newspaper-outline" size={22} color="#DC143C" />
                      <Text style={styles.cardTitle}>Summary</Text>
                    </View>
                    <View style={styles.redDivider} />
                    <Text style={styles.summaryText}>{analysisResult.summary}</Text>
                  </GlassCard>

                  {/* Key Takeaways */}
                  <GlassCard style={styles.takeawaysCard}>
                    <View style={styles.cardHeader}>
                      <Ionicons name="list-circle" size={22} color="#DC143C" />
                      <Text style={styles.cardTitle}>Key Takeaways</Text>
                    </View>
                    <View style={styles.redDivider} />
                    {analysisResult.key_takeaways.map((takeaway, index) => (
                      <View key={index} style={styles.takeawayItem}>
                        <View style={styles.starBullet}>
                          <Ionicons name="star" size={12} color="#DC143C" />
                        </View>
                        <Text style={styles.takeawayText}>{takeaway}</Text>
                      </View>
                    ))}
                  </GlassCard>

                  {/* Reset Button */}
                  <TouchableOpacity style={styles.resetButton} onPress={reset}>
                    <Ionicons name="refresh-circle" size={20} color="#FFFFFF" style={styles.buttonIcon} />
                    <Text style={styles.resetButtonText}>Analyze New Legislation</Text>
                  </TouchableOpacity>
                </Animated.View>
              )}

              {/* Footer Badge */}
              <View style={styles.footer}>
                <View style={styles.badgeContainer}>
                  <Ionicons name="ribbon" size={16} color="#DC143C" />
                  <Text style={styles.badgeText}>Congressional App Challenge</Text>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
    marginTop: 20,
  },
  titleContainer: {
    alignItems: 'center',
  },
  starRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  starSpacing: {
    marginLeft: 16,
  },
  title: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 4,
    letterSpacing: 1,
  },
  redStripe: {
    width: 120,
    height: 3,
    backgroundColor: '#DC143C',
    marginVertical: 8,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '300',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  inputSection: {
    marginBottom: 24,
  },
  inputCard: {
    padding: 24,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 15,
    minHeight: 180,
    borderWidth: 1.5,
    borderColor: 'rgba(220, 20, 60, 0.3)',
    marginBottom: 16,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  errorText: {
    color: '#DC143C',
    fontSize: 14,
    marginLeft: 6,
    flex: 1,
  },
  analyzeButton: {
    backgroundColor: '#DC143C',
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#DC143C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  analyzeButtonDisabled: {
    backgroundColor: 'rgba(220, 20, 60, 0.4)',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonIcon: {
    marginRight: 8,
  },
  analyzeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  resultSection: {
    gap: 20,
  },
  impactCard: {
    padding: 24,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 10,
    letterSpacing: 0.5,
  },
  redDivider: {
    height: 2,
    backgroundColor: '#DC143C',
    marginBottom: 20,
    width: 60,
  },
  impactScoreContainer: {
    alignItems: 'center',
  },
  scoreCircle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  scoreNumber: {
    fontSize: 52,
    fontWeight: 'bold',
  },
  scoreMax: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '300',
  },
  impactBadge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  impactLabel: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  summaryCard: {
    padding: 24,
  },
  summaryText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#FFFFFF',
    fontWeight: '300',
  },
  takeawaysCard: {
    padding: 24,
  },
  takeawayItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  starBullet: {
    marginTop: 4,
    marginRight: 12,
    width: 20,
    alignItems: 'center',
  },
  takeawayText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: '#FFFFFF',
    fontWeight: '300',
  },
  resetButton: {
    backgroundColor: '#DC143C',
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#DC143C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  footer: {
    marginTop: 32,
    alignItems: 'center',
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(220, 20, 60, 0.3)',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
    letterSpacing: 0.5,
  },
});