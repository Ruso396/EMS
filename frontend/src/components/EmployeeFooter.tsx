// src/components/EmployeeFooter.tsx
import React from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Text,
  Platform,
  Dimensions,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Svg, Path, Circle, Rect } from "react-native-svg";

type FooterItem = {
  key: "dashboard" | "attendance" | "calendar" | "payslip" | "profile";
  route: string;
  label: string;
  position: "left" | "center" | "right";
};

const leftItems: FooterItem[] = [
  { key: "dashboard", route: "EmployeeDashboard", label: "Dashboard", position: "left" },
  { key: "attendance", route: "EmployeeAttendance", label: "Attendance", position: "left" },
];

const rightItems: FooterItem[] = [
  { key: "payslip", route: "PaySlip", label: "Payslip", position: "right" },
  { key: "profile", route: "EmployeeProfile", label: "Profile", position: "right" },
];

const centerItem: FooterItem = {
  key: "calendar",
  route: "Calendar",
  label: "Calendar",
  position: "center",
};

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const EmployeeFooter: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const insets = useSafeAreaInsets();

  const isActive = (item: FooterItem) => route.name === item.route;

  const handlePress = (routeName: string) => {
    navigation.navigate(routeName as never);
  };

  // Calculate bottom padding with safe area
  const bottomPadding = Math.max(insets.bottom, Platform.OS === "ios" ? 8 : 12);
  const footerBarHeight = 70 + bottomPadding;
  
  // Calculate tighter responsive spacing (reduced gap)
  const itemSpacing = Math.max(SCREEN_WIDTH * 0.035, 14);
  
  // Calculate center button position - overlapping footer bar by ~18px for modern UI effect
  const centerButtonBottom = bottomPadding + 18;

  return (
    <View style={styles.footerWrapper}>
      <SafeAreaView edges={["bottom"]} style={styles.safeAreaContainer}>
        {/* Center Floating Button - Calendar (Overlapping footer bar for modern UI) */}
        <View style={[styles.centerButtonWrapper, { bottom: centerButtonBottom }]}>
          <TouchableOpacity
            style={styles.centerButton}
            onPress={() => handlePress(centerItem.route)}
            activeOpacity={0.8}
          >
            <View style={styles.centerButtonInner}>
              <View style={styles.centerIconWrapper}>
                <FooterIcon active={true} type={centerItem.key} isCenterButton={true} />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Main Footer Bar */}
        <View style={[styles.footerBar, { paddingBottom: bottomPadding }]}>
          {/* Left Section - Dashboard & Attendance */}
          <View style={[styles.leftSection, { gap: itemSpacing }]}>
            {leftItems.map((item) => {
              const active = isActive(item);
              return (
                <TouchableOpacity
                  key={item.key}
                  style={styles.navItem}
                  onPress={() => handlePress(item.route)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.iconContainer, active && styles.iconContainerActive]}>
                    <FooterIcon active={active} type={item.key} isCenterButton={false} />
                  </View>
                  <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Center Spacer for Floating Button */}
          <View style={styles.centerSpacer} />

          {/* Right Section - Payslip & Profile */}
          <View style={[styles.rightSection, { gap: itemSpacing }]}>
            {rightItems.map((item) => {
              const active = isActive(item);
              return (
                <TouchableOpacity
                  key={item.key}
                  style={styles.navItem}
                  onPress={() => handlePress(item.route)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.iconContainer, active && styles.iconContainerActive]}>
                    <FooterIcon active={active} type={item.key} isCenterButton={false} />
                  </View>
                  <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};

// ICON COMPONENT
const FooterIcon = ({
  active,
  type,
  isCenterButton = false,
}: {
  active: boolean;
  type: FooterItem["key"];
  isCenterButton?: boolean;
}) => {
  const inactiveColor = "#6b7280";
  const activeColor = active ? "#04052F" : inactiveColor;
  const centerButtonColor = "#ffffff";

  // For center button (always white)
  const iconColor = isCenterButton ? centerButtonColor : activeColor;
  const strokeWidth = 1.5;
  const iconSize = isCenterButton ? 26 : 24;

  return (
    <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
      {type === "dashboard" && (
        <Path
          d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"
          stroke={iconColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )}

      {type === "attendance" && (
        <>
          <Path
            d="M7 2v2m10-2v2"
            stroke={iconColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Path
            d="M5 6h14M6 4h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z"
            stroke={iconColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {type === "calendar" && (
        <>
          <Rect
            x="3"
            y="4"
            width="18"
            height="18"
            rx="2"
            stroke={iconColor}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M8 2v4m8-4v4M3 10h18"
            stroke={iconColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Circle cx="12" cy="15" r="1.2" fill={iconColor} />
          <Circle cx="16" cy="15" r="1.2" fill={iconColor} />
        </>
      )}

      {type === "payslip" && (
        <>
          <Path
            d="M6 3h12v18H6z"
            stroke={iconColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M9 7h6M9 11h6M9 15h4"
            stroke={iconColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </>
      )}

      {type === "profile" && (
        <>
          <Circle
            cx="12"
            cy="8"
            r="3"
            stroke={iconColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Path
            d="M5 20c0-4 3-6 7-6s7 2 7 6"
            stroke={iconColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </Svg>
  );
};

export default EmployeeFooter;

const styles = StyleSheet.create({
  footerWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
  },
  safeAreaContainer: {
    width: "100%",
    alignItems: "center",
  },
  footerBar: {
    width: "100%",
    flexDirection: "row",
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 0,
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 10,
    minHeight: 70,
  },
  leftSection: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  rightSection: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  centerSpacer: {
    width: 64,
    minHeight: 70,
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    paddingHorizontal: 2,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    marginBottom: 1,
  },
  iconContainerActive: {
    backgroundColor: "#eff6ff",
  },
  navLabel: {
    marginTop: 2,
    fontSize: 10.5,
    color: "#6b7280",
    fontWeight: "500",
    letterSpacing: 0.1,
    textAlign: "center",
  },
  navLabelActive: {
    color: "#04052F",
    fontWeight: "600",
  },
  centerButtonWrapper: {
    position: "absolute",
    left: "50%",
    marginLeft: -30,
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  centerButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#2563eb",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 14,
  },
  centerButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#04052F",
    alignItems: "center",
    justifyContent: "center",
  },
  centerIconWrapper: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
  },
});
