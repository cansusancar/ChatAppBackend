# 🐛 Debug Kılavuzu

## 📋 **Hızlı Başlangıç**

### **1. VS Code'da Debug Başlatma:**

```
F5 → "Debug Backend API" seç
```

### **2. Terminal'den Debug:**

```bash
# Sadece API
npm run debug:api

# Sadece Gateway
npm run debug:gateway

# Her ikisi birden
npm run debug:full
```

## 🎯 **Breakpoint Koyma**

### **Klavye Kısayolları:**

- **F9** - Satırda breakpoint toggle
- **Ctrl+Shift+F8** - Tüm breakpoint'leri temizle
- **F5** - Debug başlat/devam et
- **F10** - Step over (satır atla)
- **F11** - Step into (fonksiyona gir)
- **Shift+F11** - Step out (fonksiyondan çık)
- **Ctrl+Shift+F5** - Restart
- **Shift+F5** - Stop

### **Mouse ile:**

- Satır numarasının soluna tıkla → Kırmızı nokta
- Breakpoint'e sağ tıkla → Conditional breakpoint

## 🔍 **Debug Paneli**

### **Variables (Değişkenler):**

- Local variables
- Global variables
- Watch expressions

### **Call Stack:**

- Fonksiyon çağrı zinciri
- Her seviyede değişkenleri gör

### **Breakpoints:**

- Tüm breakpoint'lerin listesi
- Enable/disable yapabilirsin

## 🎨 **Conditional Breakpoints**

```typescript
// Örnek: Sadece belirli kullanıcı ID'si için dur
if (userId === 'specific-id') {
  // Burada breakpoint koy
  console.log('Debug point');
}
```

## 📊 **Watch Expressions**

Debug panelinde "Watch" bölümüne ekle:

```javascript
// Örnekler:
user.id;
chatRoom.participants.length;
message.content.length > 100;
```

## 🚀 **Debug Senaryoları**

### **1. Chat Room Oluşturma:**

```typescript
// api/src/chat/chat.service.ts:25
async createChatRoom(createChatRoomDto: CreateChatRoomDto, userId: string) {
  // Breakpoint burada
  const creator = await this.chatRepository.findUserById(userId);
  // ...
}
```

### **2. Message Gönderme:**

```typescript
// api/src/messages/messages.service.ts:15
async createMessage(createMessageDto: CreateMessageDto, userId: string) {
  // Breakpoint burada
  const sender = await this.userRepository.findOne({ where: { id: userId } });
  // ...
}
```

### **3. Authentication:**

```typescript
// api/src/shared/middleware/auth.guard.ts:15
async canActivate(context: ExecutionContext): Promise<boolean> {
  // Breakpoint burada
  const request = context.switchToHttp().getRequest();
  // ...
}
```

## 🔧 **Debug Ayarları**

### **Environment Variables:**

```json
{
  "NODE_ENV": "development",
  "PORT": "3000",
  "DEBUG": "app:*"
}
```

### **Console Output:**

```typescript
// Debug için console.log'lar
console.log('🔍 Debug:', { userId, chatRoomId, message });
console.table(users); // Tablo formatında
console.dir(obj, { depth: null }); // Nested objeler
```

## 🐛 **Yaygın Debug Sorunları**

### **1. Breakpoint Çalışmıyor:**

- Source maps aktif mi?
- Doğru dosyada mı?
- TypeScript compile edildi mi?

### **2. Variables Görünmüyor:**

- Scope doğru mu?
- Değişken tanımlı mı?
- Watch expressions ekle

### **3. Debug Yavaş:**

- Gereksiz breakpoint'leri kaldır
- Conditional breakpoint kullan
- Watch expressions optimize et

## 📱 **Mobile Debug (Chrome DevTools)**

```bash
# Chrome'da aç
chrome://inspect

# Remote debugging aktif et
```

## 🎯 **Performance Debug**

```typescript
// Performance timing
console.time('chatRoomCreation');
const result = await this.createChatRoom(dto, userId);
console.timeEnd('chatRoomCreation');
```

## 🔍 **Network Debug**

```typescript
// HTTP isteklerini debug et
console.log('🌐 Request:', { url, method, body });
console.log('📡 Response:', { status, data });
```
