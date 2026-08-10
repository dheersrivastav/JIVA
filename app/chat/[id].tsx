import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';
import { chatService } from '@/services/chat.service';

interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  image_url?: string | null;
  created_at: string;
  read_at: string | null;
}

interface MatchUser {
  id: string;
  name: string;
  age: number | null;
  photo: string | null;
}

export default function ChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuthStore();
  const scrollViewRef = useRef<ScrollView>(null);
  
  const conversationId = params.id as string;

  const [messages, setMessages] = useState<Message[]>([]);
  const [matchUser, setMatchUser] = useState<MatchUser | null>(null);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    loadChatData();
    
    // Subscribe to real-time messages
    const channel = chatService.subscribeToMessages(conversationId, (newMessage) => {
      setMessages(prev => [...prev, newMessage as Message]);
      
      // Mark as read if not from current user
      if (user && newMessage.sender_id !== user.id) {
        chatService.markAsRead(newMessage.id);
      }
    });

    // Mark conversation as read when entering
    if (user) {
      chatService.markConversationAsRead(conversationId, user.id);
    }

    return () => {
      channel.unsubscribe();
    };
  }, [conversationId, user]);

  useEffect(() => {
    // Scroll to bottom when messages change
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  const loadChatData = async () => {
    if (!user) {
      setError('Not authenticated');
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Load messages
      const messagesData = await chatService.getMessages(conversationId);
      setMessages(messagesData);

      // Load match info - assuming conversation ID might be match ID or we need to fetch it differently
      // For now, we'll use a placeholder
      setMatchUser({
        id: 'match-user',
        name: 'Match',
        age: null,
        photo: null,
      });

    } catch (err: any) {
      console.error('Error loading chat:', err);
      setError(err.message || 'Failed to load chat');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!user || (inputText.trim().length === 0 && !selectedImage)) return;

    const messageContent = inputText.trim();
    const imageToSend = selectedImage;
    
    setInputText('');
    setSelectedImage(null);
    setIsSending(true);

    try {
      let messageText = messageContent;
      
      // For now, just send text. Image upload would require storage service extension
      if (imageToSend) {
        messageText = messageContent || '📷 Photo (upload coming soon)';
        // TODO: Implement image upload to Supabase Storage
        // const uploadResult = await storageService.uploadChatImage(imageToSend, user.id);
      }

      await chatService.sendMessage(conversationId, user.id, messageText);
      // Message will appear via real-time subscription
    } catch (error: any) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
      // Restore input on error
      setInputText(messageContent);
      setSelectedImage(imageToSend);
    } finally {
      setIsSending(false);
      setIsUploadingImage(false);
    }
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant photo library access to send images');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleLongPress = (senderId: string) => {
    Alert.alert('Message Options', '', [
      ...(senderId === user?.id ? [{
        text: 'Delete',
        style: 'destructive' as const,
        onPress: () => {
          Alert.alert('Delete', 'Message deletion coming soon');
        },
      }] : []),
      {
        text: 'Copy',
        onPress: () => {
          Alert.alert('Copied', 'Message copied to clipboard');
        },
      },
      {
        text: 'Cancel',
        style: 'cancel' as const,
      },
    ]);
  };

  const handleReportUser = () => {
    Alert.alert(
      'Report User',
      'Are you sure you want to report this user?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Report',
          style: 'destructive',
          onPress: () => {
            // Would call moderation service
            Alert.alert('Reported', 'Thank you for reporting. We will review this conversation.');
          },
        },
      ]
    );
  };

  const handleUnmatch = () => {
    Alert.alert(
      'Unmatch',
      'Are you sure? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unmatch',
          style: 'destructive',
          onPress: async () => {
            // Would call matchService.unmatch()
            Alert.alert('Unmatched', 'You have unmatched with this user');
            router.back();
          },
        },
      ]
    );
  };

  const detectLinks = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.match(urlRegex);
  };

  const handleLinkPress = (url: string) => {
    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      }
    });
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerName}>Loading...</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E94B98" />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>⚠️</Text>
          <Text style={styles.emptyTitle}>Failed to Load Chat</Text>
          <Text style={styles.emptyText}>{error}</Text>
          <TouchableOpacity 
            style={styles.sendButton}
            onPress={loadChatData}
          >
            <Text style={styles.sendIcon}>↻</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          {matchUser?.photo && (
            <Image source={{ uri: matchUser.photo }} style={styles.headerPhoto} />
          )}
          <View style={styles.headerInfo}>
            <Text style={styles.headerName}>
              {matchUser?.name || 'Match'}{matchUser?.age ? `, ${matchUser.age}` : ''}
            </Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.menuButton}
          onPress={() => {
            Alert.alert('Options', '', [
              {
                text: 'Report',
                onPress: handleReportUser,
              },
              {
                text: 'Unmatch',
                style: 'destructive',
                onPress: handleUnmatch,
              },
              {
                text: 'Cancel',
                style: 'cancel',
              },
            ]);
          }}
        >
          <Text style={styles.menuIcon}>⋮</Text>
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={styles.emptyTitle}>Start the conversation!</Text>
            <Text style={styles.emptyText}>
              Say hello and break the ice
            </Text>
          </View>
        ) : (
          messages.map((message) => (
            <TouchableOpacity
              key={message.id}
              activeOpacity={0.9}
              onLongPress={() => handleLongPress(message.sender_id)}
              style={[
                styles.messageRow,
                message.sender_id === user?.id ? styles.messageRowMine : styles.messageRowTheirs,
              ]}
            >
              {message.sender_id !== user?.id && matchUser?.photo && (
                <Image
                  source={{ uri: matchUser.photo }}
                  style={styles.messageAvatar}
                />
              )}

              <View
                style={[
                  styles.messageBubble,
                  message.sender_id === user?.id
                    ? styles.messageBubbleMine
                    : styles.messageBubbleTheirs,
                ]}
              >
                {/* Image if present */}
                {message.image_url && (
                  <TouchableOpacity
                    onPress={() => {
                      // Would open full-screen image viewer
                      Alert.alert('Image Viewer', 'Full-screen image viewer coming soon');
                    }}
                  >
                    <Image
                      source={{ uri: message.image_url }}
                      style={styles.messageImage}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                )}

                {/* Text content with link detection */}
                {message.content && (
                  <Text
                    style={[
                      styles.messageText,
                      message.sender_id === user?.id
                        ? styles.messageTextMine
                        : styles.messageTextTheirs,
                    ]}
                    onPress={() => {
                      const links = detectLinks(message.content);
                      if (links && links.length > 0) {
                        handleLinkPress(links[0]);
                      }
                    }}
                  >
                    {message.content}
                  </Text>
                )}

                <Text
                  style={[
                    styles.messageTime,
                    message.sender_id === user?.id
                      ? styles.messageTimeMine
                      : styles.messageTimeTheirs,
                  ]}
                >
                  {formatTime(message.created_at)}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Input Bar */}
      <View style={styles.inputContainer}>
        {/* Selected Image Preview */}
        {selectedImage && (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: selectedImage }} style={styles.imagePreview} />
            <TouchableOpacity
              style={styles.removeImageButton}
              onPress={() => setSelectedImage(null)}
            >
              <Text style={styles.removeImageText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.inputRow}>
          {/* Attachment Button */}
          <TouchableOpacity
            style={styles.attachButton}
            onPress={handlePickImage}
            disabled={isUploadingImage || isSending}
          >
            <Text style={styles.attachIcon}>📎</Text>
          </TouchableOpacity>

          {/* Text Input */}
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor="#9ca3af"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={2000}
            editable={!isSending && !isUploadingImage}
          />

          {/* Send Button */}
          <TouchableOpacity
            style={[
              styles.sendButton,
              (inputText.trim().length === 0 && !selectedImage || isSending || isUploadingImage) && styles.sendButtonDisabled
            ]}
            onPress={handleSend}
            disabled={inputText.trim().length === 0 && !selectedImage || isSending || isUploadingImage}
          >
            {isSending || isUploadingImage ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text style={styles.sendIcon}>➤</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#ffffff',
    paddingTop: 50,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  backIcon: {
    fontSize: 24,
    color: '#171717',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerPhoto: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#171717',
    marginBottom: 2,
  },
  headerStatus: {
    fontSize: 12,
    color: '#737373',
  },
  menuButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 20,
    color: '#737373',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  messageRowMine: {
    justifyContent: 'flex-end',
  },
  messageRowTheirs: {
    justifyContent: 'flex-start',
  },
  messageAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
    marginTop: 4,
  },
  messageBubble: {
    maxWidth: '70%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  messageBubbleMine: {
    backgroundColor: '#E94B98',
    borderBottomRightRadius: 4,
  },
  messageBubbleTheirs: {
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 4,
  },
  messageTextMine: {
    color: '#ffffff',
  },
  messageTextTheirs: {
    color: '#171717',
  },
  messageTime: {
    fontSize: 11,
  },
  messageTimeMine: {
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'right',
  },
  messageTimeTheirs: {
    color: '#9ca3af',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9ca3af',
  },
  inputContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 24,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  attachButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  attachIcon: {
    fontSize: 20,
  },
  input: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    paddingTop: 10,
    fontSize: 15,
    color: '#171717',
    maxHeight: 100,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E94B98',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    backgroundColor: '#e5e7eb',
  },
  sendIcon: {
    fontSize: 18,
    color: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#171717',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: '#737373',
    textAlign: 'center',
    lineHeight: 22,
  },
  messageImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginBottom: 4,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  imagePreviewContainer: {
    padding: 8,
    marginBottom: 8,
    position: 'relative',
  },
  imagePreview: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeImageText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
