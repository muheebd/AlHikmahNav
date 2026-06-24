import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, FontSizes, Spacing } from '../theme/colors';
import { useBuildings } from '../hooks/useBuildings';
import { ChatMessage, RootStackParamList } from '../types';

const QUICK_PROMPTS = [
  'Where can I eat on campus?',
  'Where is the library?',
  'How do I get to LT1?',
  'Where is the clinic?',
  'Find a quiet place to study',
  'Where is the mosque?',
];

export default function ChatScreen() {
  const { buildings } = useBuildings();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '0',
      text: 'Hi! I\'m your Al-Hikmah Campus Assistant 🎓\n\nAsk me anything like:\n• "Where can I eat?"\n• "How do I get to the library?"\n• "Which rooms are free now?"\n• "Where is the Senate Building?"',
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const buildContext = () => {
    const buildingList = buildings
      .map(
        (b) =>
          `- ${b.name} (also: ${b.nicknames.join(', ')}): ${b.category}. Services: ${b.services.join(', ')}. Location: lat ${b.latitude}, lng ${b.longitude}.`,
      )
      .join('\n');
    return `You are a helpful campus assistant for Al-Hikmah University, Ilorin, Nigeria (Adeta campus). 
Your job is to help students, staff, and visitors find locations and services on campus.

Here are all the campus buildings and facilities:
${buildingList}

Guidelines:
- Be friendly, concise, and helpful
- Always mention the building name clearly
- If the user wants directions, suggest they tap "Directions" on the building detail page or use the campus map
- If you don't know something, say so honestly
- Respond in plain text, no markdown
- Keep responses short (2-4 sentences max)`;
  };

  const sendMessage = async (text: string = input) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      text: text.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const conversationHistory = messages
        .filter((m) => m.id !== '0')
        .map((m) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text,
        }));

      const response = await fetch(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            max_tokens: 500,
            messages: [
              { role: 'system', content: buildContext() },
              ...conversationHistory,
              { role: 'user', content: text.trim() },
            ],
          }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.log('Groq API Error:', JSON.stringify(errorData));
        throw new Error(errorData.error?.message || 'API request failed');
      }

      const data = await response.json();
      const reply =
        data.choices?.[0]?.message?.content ||
        "Sorry, I couldn't process that. Please try again.";

      const mentionedBuilding = buildings.find(
        (b) =>
          reply.toLowerCase().includes(b.name.toLowerCase()) ||
          b.nicknames.some((n) =>
            reply.toLowerCase().includes(n.toLowerCase()),
          ),
      );

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: reply,
        sender: 'bot',
        timestamp: new Date(),
        buildingRef: mentionedBuilding,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.log('Chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: "I'm having trouble connecting right now. Please check your internet and try again.",
          sender: 'bot',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (messages.length > 1) {
      setTimeout(
        () => flatListRef.current?.scrollToEnd({ animated: true }),
        100,
      );
    }
  }, [messages]);

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isUser = item.sender === 'user';
    return (
      <View style={[styles.messageRow, isUser && styles.messageRowUser]}>
        {!isUser && (
          <View style={styles.avatar}>
            <Ionicons name="school" size={16} color={Colors.white} />
          </View>
        )}
        <View
          style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleBot]}
        >
          <Text style={[styles.bubbleText, isUser && styles.bubbleTextUser]}>
            {item.text}
          </Text>
          {item.buildingRef && (
            <TouchableOpacity
              style={styles.buildingLink}
              onPress={() =>
                navigation.navigate('BuildingDetail', {
                  building: item.buildingRef!,
                })
              }
            >
              <Ionicons name="location" size={14} color={Colors.primary} />
              <Text style={styles.buildingLinkText}>
                View {item.buildingRef.name}
              </Text>
              <Ionicons
                name="chevron-forward"
                size={12}
                color={Colors.primary}
              />
            </TouchableOpacity>
          )}
          <Text
            style={[
              styles.timeText,
              isUser && { color: 'rgba(255,255,255,0.6)' },
            ]}
          >
            {item.timestamp.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerAvatar}>
            <Ionicons name="school" size={22} color={Colors.white} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Campus Assistant</Text>
            <View style={styles.onlineRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineText}>Always available</Text>
            </View>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            loading ? (
              <View style={styles.typingIndicator}>
                <View style={styles.avatar}>
                  <Ionicons name="school" size={16} color={Colors.white} />
                </View>
                <View style={styles.bubbleBot}>
                  <ActivityIndicator size="small" color={Colors.gray} />
                </View>
              </View>
            ) : null
          }
        />

        {messages.length <= 1 && (
          <FlatList
            data={QUICK_PROMPTS}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item}
            contentContainerStyle={styles.quickRow}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.quickChip}
                onPress={() => sendMessage(item)}
              >
                <Text style={styles.quickChipText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        )}

        <View style={styles.inputBar}>
          <TextInput
            style={styles.textInput}
            value={input}
            onChangeText={setInput}
            placeholder="Ask anything about campus..."
            placeholderTextColor={Colors.gray}
            multiline
            maxLength={300}
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              (!input.trim() || loading) && styles.sendBtnDisabled,
            ]}
            onPress={() => sendMessage()}
            disabled={!input.trim() || loading}
          >
            <Ionicons name="send" size={18} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.grayBg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: Colors.white,
    fontSize: FontSizes.lg,
    fontWeight: '700',
  },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ADE80',
  },
  onlineText: { color: 'rgba(255,255,255,0.8)', fontSize: FontSizes.xs },
  messageList: {
    padding: Spacing.md,
    gap: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginBottom: 4,
  },
  messageRowUser: { flexDirection: 'row-reverse' },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bubble: { maxWidth: '80%', borderRadius: 18, padding: Spacing.sm + 2 },
  bubbleBot: {
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  bubbleUser: { backgroundColor: Colors.primary, borderBottomRightRadius: 4 },
  bubbleText: { fontSize: FontSizes.md, color: Colors.black, lineHeight: 20 },
  bubbleTextUser: { color: Colors.white },
  timeText: {
    fontSize: 10,
    color: Colors.gray,
    marginTop: 4,
    textAlign: 'right',
  },
  buildingLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary + '12',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 6,
  },
  buildingLinkText: {
    flex: 1,
    fontSize: FontSizes.xs,
    color: Colors.primary,
    fontWeight: '600',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: Spacing.md,
    marginBottom: 4,
  },
  quickRow: {
    paddingHorizontal: Spacing.md,
    gap: 8,
    paddingBottom: Spacing.sm,
  },
  quickChip: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  quickChipText: {
    fontSize: FontSizes.xs,
    color: Colors.primary,
    fontWeight: '600',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  textInput: {
    flex: 1,
    fontSize: FontSizes.md,
    color: Colors.black,
    backgroundColor: Colors.grayBg,
    borderRadius: 22,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    maxHeight: 100,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: { backgroundColor: Colors.grayLight },
});
