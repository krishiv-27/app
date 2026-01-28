import React, { useState, useEffect } from 'react';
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
import Constants from 'expo-constants';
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

  const backendUrl = Constants.expoConfig?.extra?.EXPO_BACKEND_URL || 'http://localhost:8001';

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
    if (score <= 3) return '#4ADE80';
    if (score <= 6) return '#FBBF24';
    if (score <= 8) return '#FB923C';
    return '#EF4444';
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
        colors={['#0A192F', '#002147']}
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
              {/* Header */}
              <View style={styles.header}>
                <MotiView
                  from={{ opacity: 0, translateY: -20 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{ type: 'timing', duration: 600 }}
                >
                  <Text style={styles.title}>CivicBridge</Text>
                  <Text style={styles.subtitle}>AI-Driven Legislative Simplification</Text>
                </MotiView>
              </View>

              {/* Input Section */}
              {!analysisResult && (
                <MotiView
                  from={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'timing', duration: 500, delay: 200 }}
                  style={styles.inputSection}
                >
                  <GlassCard style={styles.inputCard}>
                    <Text style={styles.label}>Legislative Text</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Paste legislative text here..."
                      placeholderTextColor="rgba(255, 255, 255, 0.4)"
                      multiline
                      value={inputText}
                      onChangeText={setInputText}
                      textAlignVertical="top"
                    />
                    
                    {error ? (
                      <Text style={styles.errorText}>{error}</Text>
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
                        <ActivityIndicator color="#0A192F" />
                      ) : (
                        <>
                          <Ionicons name="sparkles" size={20} color="#0A192F" style={styles.buttonIcon} />
                          <Text style={styles.analyzeButtonText}>Analyze</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </GlassCard>
                </MotiView>
              )}

              {/* Analysis Result */}
              {analysisResult && (
                <MotiView
                  from={{ opacity: 0, translateY: 20 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{ type: 'timing', duration: 600 }}
                  style={styles.resultSection}
                >
                  {/* Impact Score */}
                  <GlassCard style={styles.impactCard}>
                    <View style={styles.impactHeader}>
                      <Ionicons name="analytics" size={24} color="#60A5FA" />
                      <Text style={styles.impactTitle}>Impact Assessment</Text>
                    </View>
                    <View style={styles.impactScoreContainer}>
                      <View style={styles.scoreCircle}>
                        <Text style={[
                          styles.scoreNumber,
                          { color: getImpactColor(analysisResult.impact_score) }
                        ]}>
                          {analysisResult.impact_score}
                        </Text>
                        <Text style={styles.scoreMax}>/10</Text>
                      </View>
                      <Text style={[
                        styles.impactLabel,
                        { color: getImpactColor(analysisResult.impact_score) }
                      ]}>
                        {getImpactLabel(analysisResult.impact_score)}
                      </Text>
                    </View>
                  </GlassCard>

                  {/* Summary */}
                  <GlassCard style={styles.summaryCard}>
                    <View style={styles.sectionHeader}>
                      <Ionicons name="document-text" size={22} color="#60A5FA" />
                      <Text style={styles.sectionTitle}>Summary</Text>
                    </View>
                    <Text style={styles.summaryText}>{analysisResult.summary}</Text>
                  </GlassCard>

                  {/* Key Takeaways */}
                  <GlassCard style={styles.takeawaysCard}>
                    <View style={styles.sectionHeader}>
                      <Ionicons name="list" size={22} color="#60A5FA" />
                      <Text style={styles.sectionTitle}>Key Takeaways</Text>
                    </View>
                    {analysisResult.key_takeaways.map((takeaway, index) => (
                      <View key={index} style={styles.takeawayItem}>
                        <View style={styles.bulletPoint} />
                        <Text style={styles.takeawayText}>{takeaway}</Text>
                      </View>
                    ))}
                  </GlassCard>

                  {/* Reset Button */}
                  <TouchableOpacity style={styles.resetButton} onPress={reset}>
                    <Ionicons name="refresh" size={20} color="#60A5FA" style={styles.buttonIcon} />
                    <Text style={styles.resetButtonText}>Analyze New Text</Text>
                  </TouchableOpacity>
                </MotiView>
              )}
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
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '300',
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  inputSection: {
    marginBottom: 24,
  },
  inputCard: {
    padding: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 15,
    minHeight: 180,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 16,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginBottom: 12,
  },
  analyzeButton: {
    backgroundColor: '#60A5FA',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  analyzeButtonDisabled: {
    backgroundColor: 'rgba(96, 165, 250, 0.3)',
  },
  buttonIcon: {
    marginRight: 8,
  },
  analyzeButtonText: {
    color: '#0A192F',
    fontSize: 16,
    fontWeight: '700',
  },
  resultSection: {
    gap: 20,
  },
  impactCard: {
    padding: 24,
  },
  impactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  impactTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  impactScoreContainer: {
    alignItems: 'center',
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  scoreNumber: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  scoreMax: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '300',
  },
  impactLabel: {
    fontSize: 20,
    fontWeight: '600',
  },
  summaryCard: {
    padding: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  summaryText: {
    fontSize: 15,
    lineHeight: 24,
    color: 'rgba(255, 255, 255, 0.9)',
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
  bulletPoint: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#60A5FA',
    marginTop: 8,
    marginRight: 12,
  },
  takeawayText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '300',
  },
  resetButton: {
    backgroundColor: 'rgba(96, 165, 250, 0.1)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#60A5FA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  resetButtonText: {
    color: '#60A5FA',
    fontSize: 16,
    fontWeight: '600',
  },
});