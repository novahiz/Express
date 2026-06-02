import React, { useState, useRef } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  FlatList, 
  KeyboardAvoidingView, 
  Platform,
  Dimensions,
  Linking,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { 
  FadeIn, 
  FadeInDown,
  Layout,
  SlideInRight,
  SlideInLeft
} from 'react-native-reanimated';
import { 
  ArrowLeft, 
  Phone, 
  Send, 
  Plus, 
  Image as ImageIcon, 
  Camera, 
  MapPin,
  MoreVertical,
  Check,
  CheckCheck
} from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useAgentStore } from '../../../core/store/use-agent-store';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

const { width } = Dimensions.get('window');

interface Message {
  id: string;
  text: string;
  sender: 'me' | 'other';
  time: string;
  status?: 'sent' | 'delivered' | 'read';
}

export const LivreurChatDetailScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const { id } = (route.params as any) || { id: '1024' };
  
  const [message, setMessage] = useState('');
  const hydrateChat = useAgentStore((state) => state.hydrateChat);
  const sendChatMessage = useAgentStore((state) => state.sendChatMessage);
  const storedMessages = useAgentStore((state) => state.chatMessages[id] || []);

  const flatListRef = useRef<FlatList>(null);
  const formattedMessages: Message[] = storedMessages.map((msg: any) => ({
    id: msg.id,
    text: msg.content,
    sender: msg.sender_role === 'agent' ? 'me' : 'other',
    time: new Date(msg.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    status: 'read',
  }));

  React.useEffect(() => {
    hydrateChat(id);
  }, [hydrateChat, id]);

  const handleSend = () => {
    if (!message.trim()) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    sendChatMessage(id, message);
    setMessage('');
    
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleAttach = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Pièce jointe', 'Position et photo ajoutées au fil de mission.');
    sendChatMessage(id, 'Position actuelle partagée avec le client.');
  };

  const renderItem = ({ item, index }: { item: Message; index: number }) => {
    const isMe = item.sender === 'me';
    
    return (
      <Animated.View 
        entering={isMe ? SlideInRight.springify() : SlideInLeft.springify()}
        layout={Layout.springify()}
        style={[
          styles.messageWrapper,
          isMe ? styles.myMessageWrapper : styles.otherMessageWrapper
        ]}
      >
        <View style={[
          styles.messageBubble,
          isMe 
            ? [styles.myBubble, { backgroundColor: colors.primary }] 
            : [styles.otherBubble, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#F0F0F0' }]
        ]}>
          <Text style={[
            styles.messageText, 
            { color: isMe ? '#FFF' : colors.text }
          ]}>
          {item.text}
          </Text>
          
          <View style={styles.messageFooter}>
            <Text style={[
              styles.timeText, 
              { color: isMe ? 'rgba(255,255,255,0.7)' : colors.muted }
            ]}>
              {item.time}
            </Text>
            {isMe && (
              <View style={styles.statusIcon}>
                {item.status === 'read' ? (
                  <CheckCheck size={12} color="#FFF" />
                ) : (
                  <Check size={12} color="#FFF" />
                )}
              </View>
            )}
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}
          >
            <ArrowLeft size={22} color={colors.text} />
          </TouchableOpacity>
          
          <View style={styles.headerInfo}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Client • Marc D.</Text>
            <View style={styles.statusRow}>
              <View style={styles.onlineDot} />
              <Text style={[styles.headerSub, { color: colors.muted }]}>Mission #{id}</Text>
            </View>
          </View>
          
          <TouchableOpacity 
            style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}
            onPress={() => Linking.openURL('tel:00000000')}
          >
            <Phone size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <FlatList
          ref={flatListRef}
          data={formattedMessages}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          initialNumToRender={15}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={true}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          <View style={[
            styles.inputContainer, 
            { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FFF', borderTopColor: isDark ? 'rgba(255,255,255,0.05)' : '#EEE' }
          ]}>
            <TouchableOpacity style={styles.attachBtn} onPress={handleAttach}>
              <Plus size={24} color={colors.primary} />
            </TouchableOpacity>
            
            <View style={[styles.inputWrapper, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}>
              <AppTextInput
                placeholder="Message..."
                placeholderTextColor={colors.muted}
                style={[styles.input, { color: colors.text }]}
                value={message}
                onChangeText={setMessage}
                multiline
              />
            </View>
            
            <TouchableOpacity 
              style={[
                styles.sendBtn, 
                { backgroundColor: message.trim() ? colors.primary : colors.muted + '20' }
              ]}
              onPress={handleSend}
              disabled={!message.trim()}
            >
              <Send size={20} color={message.trim() ? '#FFF' : colors.muted} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  attachBtn: {
    alignItems: 'center',
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  backBtn: {
    alignItems: 'center',
    borderRadius: 14,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    borderBottomColor: 'rgba(155,161,166,0.05)',
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 16,
  },
  headerSub: {
    fontSize: 12,
    fontWeight: '700',
    opacity: 0.8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  input: {
    fontSize: 15,
    fontWeight: '600',
    paddingVertical: 10,
  },
  inputContainer: {
    alignItems: 'flex-end',
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputWrapper: {
    borderRadius: 22,
    flex: 1,
    justifyContent: 'center',
    maxHeight: 120,
    paddingHorizontal: 16,
  },
  listContent: {
    padding: 20,
    paddingBottom: 30,
  },
  messageBubble: {
    borderRadius: 24,
    maxWidth: width * 0.75,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  messageFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  messageText: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  messageWrapper: {
    marginBottom: 16,
    width: '100%',
  },
  myBubble: {
    borderBottomRightRadius: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  myMessageWrapper: {
    alignItems: 'flex-end',
  },
  onlineDot: {
    backgroundColor: '#34C759',
    borderRadius: 3,
    height: 6,
    marginRight: 6,
    width: 6,
  },
  otherBubble: {
    borderBottomLeftRadius: 4,
  },
  otherMessageWrapper: {
    alignItems: 'flex-start',
  },
  sendBtn: {
    alignItems: 'center',
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  statusIcon: {
    marginLeft: 2,
  },
  statusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 2,
  },
  timeText: {
    fontSize: 10,
    fontWeight: '700',
  },
});

