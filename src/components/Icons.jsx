import { siFacebook, siInstagram, siTiktok, siX, siYoutube } from 'simple-icons'
export {
  ArrowUpRight, ArrowRight, Search, User, Menu, X as Close, ShoppingBag, Minus, Plus, Trash2,
  Laptop, Smartphone, Tablet, Monitor, Keyboard, Headphones, Speaker, Watch, PlugZap, Earth,
  PhoneCall, ClipboardList, Truck, ShieldCheck, BadgeCheck, MessageCircle, PackageCheck, Mail, MapPin, Phone, Sparkles, Cpu, Gamepad2, Palette, Briefcase, GraduationCap, CircleCheck, ArrowLeft,
  Car, Heart, LogOut, CalendarDays, Computer, KeyRound,
} from 'lucide-react'

const SOCIAL = { x: siX, facebook: siFacebook, instagram: siInstagram, tiktok: siTiktok, youtube: siYoutube }
export function Social({ name, size = 20 }) {
  const i = SOCIAL[name]
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={i.path} /></svg>
}
