import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

const { width } = Dimensions.get("window");

const TermsScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons
          name="arrow-back"
          size={22}
          color="#000"
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>Privacy Policy</Text>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={{ paddingBottom: 100 }} // To avoid button overlap
        showsVerticalScrollIndicator={true}
      >
        <Text style={styles.clauseTitle}>Privacy Policy</Text>
        <Text style={styles.clauseText}>
          This Privacy Policy (“Policy”) constitutes a legally binding agreement
          between the user (“User”, “you”, “your”) and Ambajogai Connect App,
          its affiliates (collectively “Company”, “we”, “us”, “our”), governing
          the manner in which personal information and data is collected,
          processed, stored, used, disclosed, and safeguarded in connection with
          access to and use of the Company’s application, website, and related
          services (“Platform”).
        </Text>
        <Text style={styles.clauseText}>
          By accessing, registering with, or using the Platform, you expressly
          acknowledge that you have read, understood, and agreed to this Policy
          and consent to the collection, use, storage, transfer, and disclosure
          of your information as described herein. If you do not agree with this
          Policy, you must immediately discontinue use of the Platform.
        </Text>
        <Text style={styles.clauseTitle}>1. Collection of Information</Text>
        <Text style={styles.clauseTitle2}>
          We may collect, receive, and process the following categories of
          information:
        </Text>
        <Text style={styles.clauseText}>
          1. <Text style={styles.bold}>Personal Information:</Text> Including
          but not limited to name, age, gender, contact number, email address,
          residential or business address, identification documents, and login
          credentials voluntarily provided by you. .{"\n"}
          2. <Text style={styles.bold}>Transactional Information:</Text> Data
          relating to listings, postings, communications, purchases, sales,
          employment applications, property inquiries, and related activities
          undertaken through the Platform.
          {"\n"}
          3. <Text style={styles.bold}>Business Information:</Text> Information
          submitted by local businesses, agents, or promoters in connection with
          job postings, property listings, offers, advertisements, or events
          {"\n"}
          4. <Text style={styles.bold}>
            Device and Technical Information:
          </Text>{" "}
          IP address, geolocation, browser type, operating system, device
          identifiers, network information, access dates, log data, and cookies
          or similar technologies.
          {"\n"}
          4. <Text style={styles.bold}>
            Advertising and Analytics Data:
          </Text>{" "}
          Data collected by third-party service providers including Google
          AdSense and analytics tools for the purposes of serving advertisements
          and measuring usage. to use, display, and promote your content.{"\n"}
        </Text>

        <Text style={styles.clauseTitle}>2. Data Retention</Text>
        <Text style={styles.clauseText}>
          The Company shall retain information only for such period as necessary
          to fulfill the purposes outlined herein, or as mandated by law,
          regulatory requirements, or legitimate business needs. Certain
          transactional or legal records may be retained beyond account closure
          for audit, compliance, or dispute-resolution purposes.
        </Text>
        <Text style={styles.clauseTitle}>
          5. Cookies and Tracking Technologies
        </Text>
        <Text style={styles.clauseTitle2}>
          The Platform may employ cookies, pixels, and similar technologies to:
        </Text>
        <Text style={styles.clauseText}>
          • Authenticate Users,{"\n"}• Analyze Platform usage,{"\n"}• Deliver
          targeted advertisements, and{"\n"}• Improve service functionality.
          {"\n"}
          <Text>
            By continuing to use the Platform, you consent to the use of such
            technologies. Users may disable cookies in their browser settings;
            however, certain features may be limited
          </Text>
        </Text>

        <Text style={styles.clauseTitle}>6. Data Security</Text>
        <Text style={styles.clauseText}>
          The Company adopts commercially reasonable technical and
          organizational measures to protect information against unauthorized
          access, alteration, disclosure, or destruction. Notwithstanding, the
          Company does not guarantee absolute security and shall not be
          responsible for breaches, hacking incidents, or unauthorized access
          beyond its reasonable control.
        </Text>

        <Text style={styles.clauseTitle}>7. Children’s Data</Text>
        <Text style={styles.clauseText}>
          Use of the Platform is restricted to individuals aged 18 years and
          above. The Company does not knowingly collect or process data of
          minors. If any such data is inadvertently collected, the Company
          reserves the right to delete such information.
        </Text>

        <Text style={styles.clauseTitle}>8. User Rights</Text>
        <Text style={styles.clauseText}>
          Subject to applicable laws, Users may request to:{"\n"}
          For any queries, complaints, or rights-requests concerning this
          Policy, please contact:{"\n"}
          <Text
            style={styles.link}
            onPress={() => Linking.openURL("mailto:ambajogaiconnect@gmail.com")}
          >
            📧 ambajogaiconnect@gmail.com
          </Text>
        </Text>
      </ScrollView>

      {/* Fixed Bottom Button */}
      <View style={styles.bottomBar}>
              <TouchableOpacity style={styles.button} onPress={() => router.back()}>
                <Text style={styles.buttonText}>Accept & Continue</Text>
              </TouchableOpacity>
            </View>
    </View>
  );
};

export default TermsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E0F7FF", // Light blue background like image
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 10,
    color: "#000",
  },
  scrollArea: {
    flex: 1,
    backgroundColor: "#fff",
    margin: 12,
    borderRadius: 10,
    padding: 16,
  },
  clauseTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 6,
    color: "#000",
  },
  clauseText: {
    fontSize: 14,
    color: "#444",
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  button: {
    backgroundColor: "#2196F3",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
  clauseTitle2: {
    fontSize: 15,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 8,
  },
  bold: { fontWeight: "bold", color: "#000" },
  link: {
    color: "#2ABAFF",
    textDecorationLine: "underline",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
});
