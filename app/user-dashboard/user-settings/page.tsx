"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "@/components/custom-theme-provider";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Camera,
  User,
  Lock,
  Palette,
  Moon,
  Sun,
  Shield,
  ShieldOff,
  AlertCircle,
  Eye,
  Phone,
  EyeOff,
  Wallet,
  Plus,
  Trash2,
  Mail,
  Edit2,
  ChevronDown,
  Loader2,
  Globe,
} from "lucide-react";

import ImageCropModal from "@/components/user-dashboard/ImageCropModal";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// ─── Design tokens (near-black cards + dark-green glow from the top edge) ────
const CARD =
  "relative overflow-hidden rounded-3xl border border-border bg-card p-6 " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

// Inner tiles / rows sitting inside a card
const TILE =
  "rounded-2xl border border-border bg-muted/30 " +
  "dark:border-white/[0.08] dark:bg-[#0b0d0c] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.06)_0%,rgba(0,0,0,0)_55%)]";

// Mint accent text (like "View all", "5 days remaining")
const ACCENT = "text-emerald-600 dark:text-emerald-300";

// Dark green fill for icon tiles / avatars
const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

// Text inputs
const INPUT =
  "w-full rounded-2xl border border-border bg-muted/30 text-foreground " +
  "dark:border-white/10 dark:bg-white/[0.03] " +
  "text-sm outline-none transition-colors placeholder:text-muted-foreground/60 " +
  "focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10";

// Primary: dark green fill, mint text, pill
const PRIMARY_BTN =
  "group flex w-full cursor-pointer items-center justify-center gap-2 rounded-full " +
  "border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm " +
  "transition-all duration-300 hover:bg-[#11503d] hover:border-emerald-400/50 " +
  "active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed";

// Secondary: dark pill with thin border (like "Tap In" / "Vote")
const SECONDARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted/40 " +
  "text-foreground font-semibold text-sm cursor-pointer transition-all " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const LABEL = "text-xs font-semibold text-muted-foreground";

const CARD_TITLE = "text-base font-bold tracking-tight flex items-center gap-2 text-foreground";

// Skeleton block color
const SK = "bg-muted dark:bg-white/[0.06]";

// ─── Loading Skeleton Components ───────────────────────────────────────────
function IdentitySkeleton() {
  return (
    <div className={CARD}>
      <div className="flex items-center gap-2 mb-6">
        <div className={`w-4 h-4 ${SK} rounded animate-pulse`} />
        <div className={`h-4 w-20 ${SK} rounded animate-pulse`} />
      </div>
      <div className="flex flex-col items-center">
        <div className="relative mb-6">
          <div className={`w-32 h-32 rounded-full ${SK} animate-pulse`} />
          <div className={`absolute -bottom-1 -right-1 w-10 h-10 ${SK} rounded-full animate-pulse`} />
        </div>
        <div className={`h-5 w-24 ${SK} rounded animate-pulse mb-2`} />
        <div className={`h-3 w-32 ${SK} rounded animate-pulse`} />
      </div>
    </div>
  );
}

function AccountStatusSkeleton() {
  return (
    <div className={CARD}>
      <div className={`h-4 w-24 ${SK} rounded animate-pulse mb-4`} />
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex justify-between items-center">
            <div className={`h-3 w-16 ${SK} rounded animate-pulse`} />
            <div className={`h-5 w-20 ${SK} rounded-full animate-pulse`} />
          </div>
        ))}
      </div>
    </div>
  );
}

function PersonalInfoSkeleton() {
  return (
    <div className={CARD}>
      <div className="flex items-center gap-2 mb-6">
        <div className={`w-4 h-4 ${SK} rounded animate-pulse`} />
        <div className={`h-4 w-32 ${SK} rounded animate-pulse`} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="space-y-1">
            <div className={`h-3 w-20 ${SK} rounded animate-pulse`} />
            <div className={`h-10 w-full ${SK} rounded-2xl animate-pulse`} />
          </div>
        ))}
        <div className="md:col-span-2 pt-2">
          <div className={`h-11 w-full ${SK} rounded-full animate-pulse`} />
        </div>
      </div>
    </div>
  );
}

function CryptoPayoutSkeleton() {
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className={`w-4 h-4 ${SK} rounded animate-pulse`} />
          <div className={`h-4 w-32 ${SK} rounded animate-pulse`} />
        </div>
      </div>
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className={`flex items-center justify-between p-4 ${TILE}`}>
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full ${SK} animate-pulse`} />
              <div className="space-y-2">
                <div className={`h-4 w-24 ${SK} rounded animate-pulse`} />
                <div className={`h-3 w-40 ${SK} rounded animate-pulse`} />
              </div>
            </div>
            <div className="flex gap-2">
              <div className={`w-8 h-8 ${SK} rounded-full animate-pulse`} />
              <div className={`w-8 h-8 ${SK} rounded-full animate-pulse`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const SUPPORTED_CRYPTOS = [
  { name: "Bitcoin", symbol: "BTC", icon: "https://i.postimg.cc/pLhcx2Vd/bitcoin-128.png" },
  { name: "Solana", symbol: "SOL", icon: "https://i.postimg.cc/FzHG6vnh/solana-128.png" },
  { name: "Tether", symbol: "USDT", icon: "https://i.postimg.cc/nLKkcr6W/tether-128.png" },
  { name: "Ethereum", symbol: "ETH", icon: "https://i.postimg.cc/gJNH85kG/ethereum-128.png" },
  { name: "USD Coin", symbol: "USDC", icon: "https://i.postimg.cc/NGCx0WzT/usdc-128.png" },
];

interface PayoutAddress {
  id: string;
  crypto: typeof SUPPORTED_CRYPTOS[0];
  address: string;
}

// Function to truncate wallet address
const truncateAddress = (address: string, startChars: number = 6, endChars: number = 4) => {
  if (!address || address.length <= startChars + endChars) {
    return address;
  }
  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
};

export default function UserSettingsPage() {
  const router = useRouter();

  const { theme, setTheme, resolvedTheme } = useTheme();
  const darkMode = resolvedTheme === "dark";
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Personal Info State
  const [personalInfo, setPersonalInfo] = useState({
    username: "",
    name: "",
    email: "",
    phone: "",
    country: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isSavingPayout, setIsSavingPayout] = useState(false);
  const [isLoadingCryptoAddresses, setIsLoadingCryptoAddresses] = useState(true);

  // Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(true);

  // Profile image
  const [profileImage, setProfileImage] = useState<string>("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Image crop modal state
  const [showCropModal, setShowCropModal] = useState(false);
  const [selectedImageSrc, setSelectedImageSrc] = useState<string | null>(null);

  // 2FA state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Member since
  const [memberSince, setMemberSince] = useState("");
  // User role
  const [userRole, setUserRole] = useState<string[]>([]);

  // Crypto Payout Settings
  const [payoutAddresses, setPayoutAddresses] = useState<PayoutAddress[]>([]);
  const [selectedCrypto, setSelectedCrypto] = useState(SUPPORTED_CRYPTOS[0]);
  const [walletAddress, setWalletAddress] = useState("");
  const [showAddForm, setShowAddForm] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Confirmation dialog state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load user profile data
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await fetch('/api/user-dashboard/profile');
        const data = await response.json();

        if (data.success) {
          const user = data.user;
          setPersonalInfo({
            username: user.username || "",
            name: user.fullName || "",
            email: user.email || "",
            phone: user.phone || "",
            country: user.country || "",
          });
          setProfileImage(user.profileImage || "");
          setUserRole(user.role || ["user"]);
          setMemberSince(new Date(user.createdAt).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }).toUpperCase());
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
        toast.error('Failed to load profile data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  // Load crypto addresses from database
  useEffect(() => {
    const fetchCryptoAddresses = async () => {
      setIsLoadingCryptoAddresses(true);
      try {
        const response = await fetch('/api/user-dashboard/crypto-addresses');
        const data = await response.json();

        if (data.success) {
          setPayoutAddresses(data.cryptoAddresses);
        }
      } catch (error) {
        console.error('Error fetching crypto addresses:', error);
      } finally {
        setIsLoadingCryptoAddresses(false);
      }
    };

    fetchCryptoAddresses();
  }, []);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPersonalInfo((prev) => ({ ...prev, [name]: value }));
  };

  // Save Payout Address (Add or Update)
  const handleSavePayoutAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress.trim()) {
      toast.error("Please enter a wallet address");
      return;
    }

    setIsSavingPayout(true);

    try {
      const url = editingId
        ? '/api/user-dashboard/crypto-addresses'
        : '/api/user-dashboard/crypto-addresses';
      const method = editingId ? 'PUT' : 'POST';

      const body = editingId
        ? { id: editingId, crypto: selectedCrypto, address: walletAddress.trim() }
        : { crypto: selectedCrypto, address: walletAddress.trim() };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(editingId ? "Address updated successfully" : "New payout address added");

        // Refetch addresses to get updated list
        const fetchResponse = await fetch('/api/user-dashboard/crypto-addresses');
        const fetchData = await fetchResponse.json();
        if (fetchData.success) {
          setPayoutAddresses(fetchData.cryptoAddresses);
        }

        setWalletAddress("");
        setShowAddForm(false);
        setEditingId(null);
      } else {
        toast.error(data.error || 'Failed to save address');
      }
    } catch (error) {
      console.error('Error saving address:', error);
      toast.error('Failed to save address');
    } finally {
      setIsSavingPayout(false);
    }
  };

  const handleEdit = (address: PayoutAddress) => {
    setSelectedCrypto(address.crypto);
    setWalletAddress(address.address);
    setEditingId(address.id);
    setShowAddForm(true);
  };

  const handleDelete = async (id: string) => {
    setDeleteTargetId(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/user-dashboard/crypto-addresses?id=${deleteTargetId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Address deleted");
        setPayoutAddresses(prev => prev.filter(item => item.id !== deleteTargetId));
      } else {
        toast.error(data.error || 'Failed to delete address');
      }
    } catch (error) {
      console.error('Error deleting address:', error);
      toast.error('Failed to delete address');
    } finally {
      setIsDeleting(false);
      setDeleteConfirmOpen(false);
      setDeleteTargetId(null);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmOpen(false);
    setDeleteTargetId(null);
  };

  const handleAddNew = () => {
    setWalletAddress("");
    setEditingId(null);
    setSelectedCrypto(SUPPORTED_CRYPTOS[0]);
    setShowAddForm(true);
  };

  // Profile image upload - show crop modal
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Read file as data URL for crop modal
    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImageSrc(reader.result as string);
      setShowCropModal(true);
    };
    reader.readAsDataURL(file);
  };

  // Handle cropped image upload
  const handleCroppedImageUpload = async (croppedBlob: Blob) => {
    setIsUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append('file', croppedBlob, 'profile-image.jpg');

      const response = await fetch('/api/user-dashboard/profile/image', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setProfileImage(data.imageUrl);
        toast.success('Profile image uploaded successfully');
      } else {
        toast.error(data.error || 'Failed to upload image');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploadingImage(false);
      setSelectedImageSrc(null);
    }
  };

  // Profile update
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      const response = await fetch('/api/user-dashboard/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: personalInfo.username,
          fullName: personalInfo.name,
          phone: personalInfo.phone,
          country: personalInfo.country,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Profile updated successfully');
      } else {
        toast.error(data.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  // Password update
  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }

    setIsUpdatingPassword(true);

    try {
      const response = await fetch('/api/user-dashboard/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Password updated successfully");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(data.error || 'Failed to update password');
      }
    } catch (error) {
      console.error('Error updating password:', error);
      toast.error('Failed to update password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="w-full pt-4 mb-5 lg:mb-0 md:pt-10">
      <div className="max-w-5xl mx-auto">
        <div className="mb-5">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Profile &amp; Settings
          </h1>
          <div className="flex items-center gap-4 mt-1">
            <p className="text-muted-foreground text-sm">
              Manage your identity and preferences
            </p>
            <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="space-y-6 lg:sticky lg:top-4 lg:self-start">
            {/* Identity */}
            {isLoading ? (
              <IdentitySkeleton />
            ) : (
              <div className={CARD}>
                <h3 className={`${CARD_TITLE} mb-6`}>
                  <User className={`w-4 h-4 ${ACCENT}`} /> Identity
                </h3>
                <div className="flex flex-col items-center">
                  <div className="relative mb-6">
                    <div className="w-35 h-35 rounded-full overflow-hidden border-2 border-emerald-500/40 bg-[#0d3b2e]">
                      <img
                        src={profileImage || "https://github.com/shadcn.png"}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <label className="absolute bottom-1 -right-1 cursor-pointer rounded-full border border-emerald-400/30 bg-[#0d3b2e] p-2 text-emerald-100 transition-colors hover:bg-[#11503d]">
                      {isUploadingImage ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Camera className="w-4 h-4" />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={isUploadingImage}
                        onChange={handleImageUpload}
                      />
                    </label>
                  </div>
                  <p className="text-base font-bold text-foreground">{personalInfo.username}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">This is an Investor Account</p>
                </div>
              </div>
            )}

            {/* Account Status */}
            {isLoading ? (
              <AccountStatusSkeleton />
            ) : (
              <div className={CARD}>
                <div className="absolute -right-4 -top-4 opacity-[0.06]">
                  <Shield className="w-24 h-24 text-emerald-400" />
                </div>
                <h3 className={`${CARD_TITLE} mb-4`}>Account Status</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-muted-foreground">Role</span>
                    <span className={`text-[10px] bg-emerald-500/10 ${ACCENT} px-2.5 py-1 rounded-full font-bold uppercase border border-emerald-500/20`}>
                      {userRole.join(", ").toUpperCase() || "USER"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-muted-foreground">Verification</span>
                    <span className={`text-[10px] bg-emerald-500/10 ${ACCENT} px-2.5 py-1 rounded-full font-bold uppercase border border-emerald-500/20`}>Verified</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-muted-foreground">Member Since</span>
                    <span className="text-xs font-semibold text-foreground">{memberSince || "N/A"}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Appearance */}
            <div className={CARD}>
              <h3 className={`${CARD_TITLE} mb-6`}>
                <Palette className={`w-4 h-4 ${ACCENT}`} /> Appearance
              </h3>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-foreground">Dark Mode</p>
                {mounted ? (
                  <button
                    onClick={toggleTheme}
                    className={`relative w-14 h-8 rounded-full cursor-pointer border transition-colors ${
                      darkMode
                        ? "bg-[#0d3b2e] border-emerald-400/40"
                        : "bg-muted border-border"
                    }`}
                  >
                    <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-transform flex items-center justify-center ${darkMode ? "translate-x-6" : "translate-x-1"}`}>
                      {darkMode ? <Moon className="w-3.5 h-3.5 text-black" /> : <Sun className="w-3.5 h-3.5 text-yellow-500" />}
                    </div>
                  </button>
                ) : (
                  <div className="relative w-14 h-8 rounded-full border border-border bg-muted">
                    <div className="absolute top-1 w-6 h-6 rounded-full bg-white transition-transform flex items-center justify-center translate-x-1">
                      <Sun className="w-3.5 h-3.5 text-yellow-500" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            {isLoading ? (
              <PersonalInfoSkeleton />
            ) : (
              <form onSubmit={handleProfileUpdate} className={CARD}>
                <h3 className={`${CARD_TITLE} mb-6`}>
                  <User className={`w-4 h-4 ${ACCENT}`} /> Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className={LABEL}>Username</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        name="username"
                        type="text"
                        value={personalInfo.username}
                        onChange={handleInputChange}
                        className={`${INPUT} pl-10 pr-4 py-3`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className={LABEL}>Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        name="name"
                        type="text"
                        value={personalInfo.name}
                        onChange={handleInputChange}
                        className={`${INPUT} pl-10 pr-4 py-3`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className={LABEL}>Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        name="email"
                        type="email"
                        value={personalInfo.email}
                        readOnly
                        className={`${INPUT} pl-10 pr-4 py-3 cursor-not-allowed opacity-70`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className={LABEL}>Country</label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        name="country"
                        type="text"
                        value={personalInfo.country}
                        onChange={handleInputChange}
                        className={`${INPUT} pl-10 pr-4 py-3`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className={LABEL}>Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        name="phone"
                        type="tel"
                        value={personalInfo.phone}
                        onChange={handleInputChange}
                        className={`${INPUT} pl-10 pr-4 py-3`}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={isUpdating}
                      className={`${PRIMARY_BTN} px-8 py-3`}
                    >
                      {isUpdating ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Updating...
                        </>
                      ) : (
                        "Update Profile"
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Crypto Payout Settings */}
            {isLoadingCryptoAddresses ? (
              <CryptoPayoutSkeleton />
            ) : (
              <div className={CARD}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className={CARD_TITLE}>
                    <Wallet className={`w-4 h-4 ${ACCENT}`} />Payout Settings
                  </h3>
                  {payoutAddresses.length > 0 && (
                    <button
                      onClick={handleAddNew}
                      className={`flex items-center cursor-pointer gap-1.5 text-sm font-semibold ${ACCENT} hover:underline transition-colors`}
                    >
                      <Plus className="w-4 h-4" /> Add New
                    </button>
                  )}
                </div>

                {/* Saved Addresses - Always Visible Icons */}
                {payoutAddresses.length > 0 && (
                  <div className="space-y-3 mb-8">
                    {payoutAddresses.map((item) => (
                      <div key={item.id} className={`flex items-center justify-between p-4 ${TILE}`}>
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${GREEN_TILE}`}>
                            <img src={item.crypto.icon} alt={item.crypto.name} className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="font-semibold text-sm flex items-center gap-2 text-foreground">
                              {item.crypto.name}
                              <span className="text-xs text-muted-foreground font-mono">({item.crypto.symbol})</span>
                            </div>
                            <div className="font-mono text-xs text-muted-foreground">
                              {truncateAddress(item.address)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEdit(item)}
                            className="p-2 text-muted-foreground cursor-pointer hover:text-emerald-500 dark:hover:text-emerald-300 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-2 text-muted-foreground cursor-pointer hover:text-destructive transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add / Edit Form */}
                {showAddForm && (
                  <form onSubmit={handleSavePayoutAddress} className="space-y-5 border-t border-border dark:border-white/[0.07] pt-6">
                    <div className="space-y-1.5">
                      <label className={LABEL}>Payout Currency</label>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className={`w-full flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-emerald-500/10 ${TILE}`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${GREEN_TILE}`}>
                                <img src={selectedCrypto.icon} alt={selectedCrypto.name} className="w-5 h-5" />
                              </div>
                              <span className="font-semibold text-foreground">{selectedCrypto.name}</span>
                              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">{selectedCrypto.symbol}</span>
                            </div>
                            <ChevronDown className="w-4 h-4 text-muted-foreground" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-full min-w-[240px]">
                          {SUPPORTED_CRYPTOS.map((coin) => (
                            <DropdownMenuItem key={coin.symbol} onClick={() => setSelectedCrypto(coin)} className="flex items-center gap-3 cursor-pointer">
                              <img src={coin.icon} alt={coin.name} className="w-6 h-6" />
                              <span className="font-semibold">{coin.name}</span>
                              <span className="ml-auto text-xs text-muted-foreground">({coin.symbol})</span>
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="space-y-1.5">
                      <label className={LABEL}>
                        {selectedCrypto.symbol} Wallet Address
                      </label>
                      <div className="relative">
                        <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                          type="text"
                          value={walletAddress}
                          onChange={(e) => setWalletAddress(e.target.value)}
                          placeholder={`Enter ${selectedCrypto.symbol} wallet address`}
                          className={`${INPUT} pl-10 pr-4 py-3 font-mono`}
                        />
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Make sure to double-check your address. Payouts sent to wrong addresses cannot be recovered.
                      </p>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={isSavingPayout}
                        className={`${PRIMARY_BTN} flex-1 py-3`}
                      >
                        {isSavingPayout ? (
                          <>
                            <Loader2 className="w-4 h-4 cursor-pointer animate-spin" /> Saving...
                          </>
                        ) : editingId ? (
                          "Update Address"
                        ) : (
                          "Add Wallet Address"
                        )}
                      </button>

                      {editingId && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddForm(false);
                            setEditingId(null);
                            setWalletAddress("");
                          }}
                          className={`${SECONDARY_BTN} flex-1 py-3`}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                )}

                {!showAddForm && payoutAddresses.length === 0 && (
                  <button
                    onClick={handleAddNew}
                    className="w-full py-6 border border-dashed border-border dark:border-white/15 rounded-3xl text-muted-foreground hover:text-foreground hover:border-emerald-400/40 transition-colors flex flex-col items-center gap-2"
                  >
                    <Plus className="w-8 h-8" />
                    <span className="font-semibold">Add your first payout address</span>
                  </button>
                )}
              </div>
            )}

            {/* Security */}
            <div className={CARD}>
              <h3 className={`${CARD_TITLE} mb-6`}>
                <Lock className={`w-4 h-4 ${ACCENT}`} /> Security
              </h3>

              {/* Two-Factor Authentication */}
              <div className="flex items-center justify-between mb-6 pb-6 border-b border-border dark:border-white/[0.07]">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">Two-Factor Authentication</p>
                  <p className="text-xs text-muted-foreground mt-1">Add an extra layer of security</p>
                </div>
                <button
                  onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                  className={`relative w-14 h-8 rounded-full cursor-pointer border transition-colors ${
                    twoFactorEnabled
                      ? "bg-[#0d3b2e] border-emerald-400/40"
                      : "bg-muted border-border"
                  }`}
                >
                  <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-transform flex items-center justify-center ${twoFactorEnabled ? "translate-x-6" : "translate-x-1"}`}>
                    {twoFactorEnabled ? <Shield className="w-3.5 h-3.5 text-black" /> : <ShieldOff className="w-3.5 h-3.5 text-muted-foreground" />}
                  </div>
                </button>
              </div>

              <form onSubmit={handlePasswordUpdate} className="space-y-4">
                <div className="space-y-1.5">
                  <label className={LABEL}>Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className={`${INPUT} px-4 py-3`}
                      placeholder="Enter current password"
                      required
                    />
                    <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className={LABEL}>New Password</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          setPasswordsMatch(e.target.value === confirmPassword);
                        }}
                        className={`${INPUT} px-4 py-3`}
                        placeholder="Enter new password"
                        required
                        minLength={8}
                      />
                      <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1">Min 8 chars with uppercase, lowercase, and number</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className={LABEL}>Confirm New</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          setPasswordsMatch(newPassword === e.target.value);
                        }}
                        className={`${INPUT} px-4 py-3 ${confirmPassword && !passwordsMatch ? "!border-destructive" : ""}`}
                        placeholder="Confirm new password"
                        required
                      />
                      <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {confirmPassword && !passwordsMatch && (
                      <p className="text-[11px] font-semibold text-destructive flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3 h-3" /> Passwords don&apos;t match
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isUpdatingPassword || !currentPassword || !newPassword || !confirmPassword || !passwordsMatch}
                  className={`${PRIMARY_BTN} px-6 py-3.5`}
                >
                  {isUpdatingPassword ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Updating...
                    </>
                  ) : (
                    "Update Security"
                  )}
                </button>
              </form>
            </div>

            {/* Danger Zone */}
            <div className="relative overflow-hidden rounded-3xl border border-destructive/25 bg-card p-6 dark:bg-[#070908] dark:bg-[linear-gradient(180deg,rgba(239,68,68,0.07)_0%,rgba(0,0,0,0)_55%)]">
              <h3 className={`${CARD_TITLE} mb-6 text-destructive`}>
                <Shield className="w-4 h-4" /> Danger Zone
              </h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    toast.success("Logged out successfully");
                    router.push("/auth-page/login");
                  }}
                  className="flex-1 text-sm font-bold py-3 px-4 rounded-full border border-destructive text-destructive hover:bg-destructive hover:text-white transition-all cursor-pointer"
                >
                  Log out everywhere
                </button>
                <button className="flex-1 text-sm font-bold py-3 px-4 rounded-full bg-destructive text-white hover:opacity-90 transition-all cursor-pointer">
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Image Crop Modal */}
      <ImageCropModal
        isOpen={showCropModal}
        onClose={() => {
          setShowCropModal(false);
          setSelectedImageSrc(null);
        }}
        imageSrc={selectedImageSrc}
        onCropComplete={handleCroppedImageUpload}
      />

      {/* Custom Confirmation Dialog */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`${CARD} max-w-md w-full`}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-destructive/10 border border-destructive/20 flex items-center justify-center">
                <Trash2 className="w-6 h-6 text-destructive" />
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-foreground">Delete Payout Address</h3>
                <p className="text-sm text-muted-foreground">This action cannot be undone</p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-6">
              Are you sure you want to delete this payout address? Any future payouts to this address will fail.
            </p>

            <div className="flex gap-3">
              <button
                onClick={cancelDelete}
                disabled={isDeleting}
                className={`${SECONDARY_BTN} flex-1 py-3`}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="flex-1 bg-destructive cursor-pointer text-white py-3 rounded-full font-bold text-sm hover:bg-destructive/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete Address"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}