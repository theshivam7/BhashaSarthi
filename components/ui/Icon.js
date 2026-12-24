import { Platform } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

// [Ionicons name for iOS, Material name for Android]
const ICONS = {
  check: ['checkmark', 'check'],
  chevron: ['chevron-forward', 'chevron-right'],
  close: ['close', 'close'],
  code: ['code-slash-outline', 'code-tags'],
  consent: ['hand-left-outline', 'hand-back-left-outline'],
  copy: ['copy-outline', 'content-copy'],
  delete: ['trash-outline', 'delete-outline'],
  feedback: ['chatbubble-outline', 'message-outline'],
  history: ['time-outline', 'history'],
  info: ['information-circle-outline', 'information-outline'],
  listen: ['volume-medium-outline', 'volume-high'],
  mic: ['mic', 'microphone'],
  paste: ['clipboard-outline', 'content-paste'],
  person: ['person-outline', 'account-outline'],
  privacy: ['shield-checkmark-outline', 'shield-check-outline'],
  report: ['flag-outline', 'flag-outline'],
  retry: ['refresh', 'refresh'],
  share: ['share-outline', 'share-variant-outline'],
  star: ['star-outline', 'star-outline'],
  starFilled: ['star', 'star'],
  stop: ['stop', 'stop'],
  swap: ['swap-horizontal', 'swap-horizontal'],
  terms: ['document-text-outline', 'file-document-outline'],
  translate: ['language', 'translate'],
  warning: ['alert-circle-outline', 'alert-circle-outline'],
};

export default function Icon({ name, size = 22, color, style }) {
  const [ios, android] = ICONS[name];
  const Family = Platform.OS === 'ios' ? Ionicons : MaterialCommunityIcons;
  return <Family name={Platform.OS === 'ios' ? ios : android} size={size} color={color} style={style} />;
}
