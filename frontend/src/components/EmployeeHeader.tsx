// src/components/EmployeeHeader.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
  Image,
  Modal,
  Alert,
} from "react-native";
import { Svg, Path, Circle, Rect, Defs, LinearGradient, Stop } from "react-native-svg";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API, { UPLOADS_BASE_URL } from "../utils/api";

const logoImage = require("../../assets/logo bg remove.png");

// enable LayoutAnimation on Android
if (!global._WORKLET && Platform.OS === "android") {
  try {
    UIManager.setLayoutAnimationEnabledExperimental?.(true);
  } catch {}
}

type HeaderDropdownKey = "leave" | "";

type Employee = {
  first_name?: string;
  last_name?: string;
  image?: string | null;
};

const SCREEN_WIDTH = Dimensions.get("window").width;
const PANEL_WIDTH = Math.min(360, Math.round(SCREEN_WIDTH * 0.86)); // good for tablets too

// Props: navigationRef and currentRouteName
type Props = {
  navigationRef: React.RefObject<any>;
  currentRouteName?: string;
};

const EmployeeHeader: React.FC<Props> = ({ navigationRef, currentRouteName }) => {
  const insets = useSafeAreaInsets();
  const [activeDropdown, setActiveDropdown] = useState<HeaderDropdownKey>("");
  const [employee, setEmployee] = useState<Employee>({ first_name: "", last_name: "" });
  const [panelOpen, setPanelOpen] = useState(false);
  const [dateTime, setDateTime] = useState(new Date());

  // Animated value for slide panel
  const slide = useRef(new Animated.Value(-PANEL_WIDTH)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  // Live clock update
  useEffect(() => {
    const t = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Helper function to construct image URI (same as AdminHeader)
  const getImageUri = (imagePath: string | null | undefined): string | undefined => {
    if (!imagePath || imagePath === "") return undefined;
    
    // If it's already a full URL (http/https), return as is
    if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
      return imagePath;
    }
    
    // If it's a local file URI (file://), return as is
    if (imagePath.startsWith("file://")) {
      return imagePath;
    }
    
    // Otherwise, construct the full URL using UPLOADS_BASE_URL
    const cleanPath = imagePath.startsWith("/") ? imagePath.slice(1) : imagePath;
    return `${UPLOADS_BASE_URL}/${cleanPath}`;
  };

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const raw = await AsyncStorage.getItem("user");
        const user = raw ? JSON.parse(raw) : null;
        const emp_id = user?.emp_id;

        if (!emp_id) return;

        const res = await API.get(`api/employee/get_one.php?emp_id=${emp_id}`);
        const empData = res.data;
        
        setEmployee({
          first_name: empData?.first_name || "",
          last_name: empData?.last_name || "",
          image: empData?.photo || empData?.image || null,
        });
      } catch (e) {
        console.warn("Failed to fetch employee:", e);
      }
    };
    fetchEmployee();
  }, []);

  const employeeImageUri = getImageUri(employee.image);
  const employeeName = `${employee.first_name || ""} ${employee.last_name || ""}`.trim() || "Employee";

  const openPanel = () => {
    setPanelOpen(true);
    Animated.parallel([
      Animated.timing(slide, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0.45,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closePanel = (delay = 0) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    Animated.parallel([
      Animated.timing(slide, {
        toValue: -PANEL_WIDTH,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setActiveDropdown("");
      setPanelOpen(false);
    });
  };

  const toggleDropdown = (key: HeaderDropdownKey) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setActiveDropdown((prev) => (prev === key ? "" : key));
  };

  // navigate using navigationRef
  const go = (name: string, params?: any) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    closePanel();
    navigationRef.current?.navigate(name, params);
  };

  const isRoute = (name: string) => {
    return currentRouteName === name;
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Yes",
          style: "destructive",
          onPress: async () => {
            try {
              // Clear user data from AsyncStorage
              await AsyncStorage.removeItem("user");
              // Reset navigation stack and navigate to Login
              navigationRef.current?.reset({
                index: 0,
                routes: [{ name: "Login" }],
              });
            } catch (error) {
              console.warn("Logout error:", error);
              // Still navigate to login even if clearing storage fails
              navigationRef.current?.reset({
                index: 0,
                routes: [{ name: "Login" }],
              });
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <>
      <SafeAreaView
        edges={["top", "left", "right"]}
        style={[styles.safe, { paddingTop: Math.max(insets.top - 45, 0) }]}
      >
        <View style={styles.wrapper}>
          {/* Hamburger */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={openPanel}
            style={styles.hamburgerTouch}
            accessibilityLabel="Open menu"
          >
            <HamburgerIcon />
          </TouchableOpacity>

          {/* Center: Logo */}
          <View style={styles.center}>
            <Image source={logoImage} style={styles.logoImage} resizeMode="contain" />
          </View>

          {/* Right: Logout Icon */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleLogout}
            accessibilityLabel="Logout"
          >
            <LogoutIcon />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Slide-in Panel + Backdrop - Using Modal for true overlay */}
      <Modal
        visible={panelOpen}
        transparent={true}
        animationType="none"
        onRequestClose={() => closePanel()}
      >
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <TouchableWithoutFeedback onPress={() => closePanel()}>
            <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.panel,
              {
                width: PANEL_WIDTH,
                transform: [{ translateX: slide }],
                paddingTop: Math.max(insets.top - 20, 8),
                paddingBottom: insets.bottom ? insets.bottom + 12 : 18,
              },
            ]}
          >
            {/* Modern Profile Card at Top */}
            <View style={styles.profileCard}>
              <View style={styles.profileCardHeader}>
                <TouchableOpacity onPress={() => closePanel()} style={styles.closeTouch}>
                  <CloseIcon />
                </TouchableOpacity>
              </View>
              
              <View style={styles.profileCardContent}>
                <View style={styles.profileAvatarContainer}>
                  {employeeImageUri ? (
                    <Image
                      key={employeeImageUri}
                      source={{ uri: employeeImageUri }}
                      style={styles.profileAvatar}
                      resizeMode="cover"
                      onError={(error) => {
                        console.log("EmployeeHeader - Image load error:", error.nativeEvent.error);
                        console.log("EmployeeHeader - Failed URI:", employeeImageUri);
                        console.log("EmployeeHeader - Employee image path:", employee.image);
                        console.log("EmployeeHeader - UPLOADS_BASE_URL:", UPLOADS_BASE_URL);
                      }}
                      onLoad={() => {
                        console.log("EmployeeHeader - Image loaded successfully:", employeeImageUri);
                      }}
                    />
                  ) : (
                    <View style={styles.profileAvatarPlaceholder} />
                  )}
                  <View style={styles.profileStatusBadge} />
                </View>
                
                <View style={styles.profileInfo}>
                  <Text style={styles.profileName}>{employeeName}</Text>
                  <Text style={styles.profileSubtitle}>PCS.Tech</Text>
                </View>
              </View>
            </View>

            <View style={styles.panelBody}>
              {/* Divider */}
              <View style={styles.divider} />

              {/* Menu items */}
              <MenuSection
                label="Leave"
                icon={<LeaveIcon />}
                expanded={activeDropdown === "leave"}
                onToggle={() => toggleDropdown("leave")}
                items={[
                  { label: "Apply", route: "EmployeeLeaveManagement" },
                  { label: "Status", route: "LeaveStatus" },
                ]}
                onItemPress={go}
                isRoute={isRoute}
              />

              <TouchableOpacity
                style={styles.singleLink}
                activeOpacity={0.7}
                onPress={() => go("EmployeeProfile")}
              >
                <View style={styles.iconBox}>
                  <Svg width={20} height={20} viewBox="0 0 24 24">
                    <Path 
                      d="M12 15a3 3 0 100-6 3 3 0 000 6z" 
                      fill="#475569" 
                    />
                    <Path 
                      d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" 
                      stroke="#475569" 
                      strokeWidth={1.5}
                      fill="none"
                    />
                  </Svg>
                </View>
                <Text style={styles.singleLinkText}>Settings</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
};

export default EmployeeHeader;

/* -------------------------
   Subcomponents & Icons
   ------------------------- */

type MenuItem = { label: string; route: string };
type MenuSectionProps = {
  label: string;
  icon?: React.ReactNode;
  expanded: boolean;
  onToggle: () => void;
  items: MenuItem[];
  onItemPress: (route: string) => void;
  isRoute: (name: string) => boolean;
};

const MenuSection: React.FC<MenuSectionProps> = ({
  label,
  icon,
  expanded,
  onToggle,
  items,
  onItemPress,
  isRoute,
}) => {
  return (
    <View style={menuStyles.section}>
      <TouchableOpacity activeOpacity={0.7} style={menuStyles.row} onPress={onToggle}>
        <View style={menuStyles.leftRow}>
          <View style={menuStyles.iconBox}>{icon}</View>
          <Text style={menuStyles.label}>{label}</Text>
        </View>
        <View style={menuStyles.chev}>
          <Svg width={16} height={16} viewBox="0 0 24 24">
            <Path
              d={expanded ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"}
              stroke="#64748b"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={menuStyles.items}>
          {items.map((it) => {
            const active = isRoute(it.route);
            return (
              <TouchableOpacity
                key={it.route}
                style={menuStyles.item}
                activeOpacity={0.7}
                onPress={() => onItemPress(it.route)}
              >
                <View style={menuStyles.itemContent}>
                  <View style={[menuStyles.indicatorBar, active && menuStyles.indicatorBarActive]} />
                  <Text style={[menuStyles.itemText, active && menuStyles.itemTextActive]}>
                    {it.label}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
};

/* Icons and styles */
const HamburgerIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24">
    <Path 
      d="M3 7h18M3 12h18M3 17h18" 
      stroke="#1f2937" 
      strokeWidth={2.2} 
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CloseIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24">
    <Path 
      d="M18 6L6 18M6 6l12 12" 
      stroke="#64748b" 
      strokeWidth={2.5} 
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LeaveIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24">
    <Path 
      d="M6 3h12v18H6z" 
      stroke="#475569" 
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path 
      d="M9 7h6M9 11h6M9 15h4" 
      stroke="#475569" 
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  </Svg>
);

const LogoutIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24">
    <Path 
      d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" 
      stroke="#E53935" 
      strokeWidth={2.2} 
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

const styles = StyleSheet.create({
  safe: {
    backgroundColor: "#ffffff",
  },
  wrapper: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 20,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 3,
  },
  hamburgerTouch: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  center: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    flex: 1,
    marginLeft: 12,
  },
  logoImage: {
    width: 140,
    height: 45,
  },
  right: {
    marginLeft: 8,
  },
 

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000",
  },
  panel: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 4, height: 0 },
    elevation: 16,
    borderRightWidth: 1,
    borderRightColor: "#f1f5f9",
  },
  profileCard: {
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingBottom: 16,
  },
  profileCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingTop: 4,
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  logoInnerSmall: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
    color: "#0f1b3a",
  },
  closeTouch: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  profileCardContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 2,
  },
  profileAvatarContainer: {
    position: "relative",
    marginRight: 14,
  },
  profileAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: "#ffffff",
    backgroundColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: "hidden",
  },
  profileAvatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#cbd5e1",
    borderWidth: 3,
    borderColor: "#ffffff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  profileStatusBadge: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#10b981",
    borderWidth: 3,
    borderColor: "#ffffff",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: 0.2,
    marginBottom: 4,
  },
  profileSubtitle: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  panelBody: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginBottom: 16,
  },

  singleLink: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 12,
    marginTop: 4,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  singleLinkText: {
    fontSize: 15,
    color: "#0f172a",
    fontWeight: "600",
    letterSpacing: 0.1,
  },
});

const menuStyles = StyleSheet.create({
  section: {
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginBottom: 2,
  },
  leftRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  label: {
    fontSize: 15,
    color: "#0f172a",
    fontWeight: "600",
    letterSpacing: 0.1,
  },
  chev: {
    paddingHorizontal: 4,
  },
  items: {
    paddingLeft: 52,
    paddingTop: 4,
  },
  item: {
    marginBottom: 2,
    borderRadius: 10,
    overflow: "hidden",
  },
  itemContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingRight: 12,
    position: "relative",
  },
  indicatorBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: "transparent",
    borderRadius: 2,
  },
  indicatorBarActive: {
    backgroundColor: "#3b82f6",
  },
  itemText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
    marginLeft: 8,
    letterSpacing: 0.1,
  },
  itemTextActive: {
    color: "#0f172a",
    fontWeight: "700",
  },
});

