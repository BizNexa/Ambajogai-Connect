import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

const TermsConditions = ({ navigation } : {navigation:any}) => {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms & Conditions</Text>
        <View style={{ width: 24 }} /> 
      </View>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollArea}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <Text style={styles.clauseTitle}>1. Acceptance</Text>
        <Text style={styles.clauseText}>
          • By using the Platform, you confirm that you are at least 18 years of age and legally competent to contract under Indian law.{"\n"}
          • If you are using the Platform on behalf of a business, you represent that you have authority to bind such entity.{"\n"}
          • You are solely responsible for maintaining the confidentiality of your login credentials and for any activity under your account.{"\n"}
          • The Platform reserves the right to refuse, suspend, or terminate accounts found violating these Terms or applicable laws.{"\n"}
          • Continued use constitutes acceptance of updated Terms.
        </Text>
        <Text style={styles.clauseTitle}>2. Description of Service</Text>
        <Text style={styles.clauseTitle2}>The Platform provides digital services including:</Text>
        <Text style={styles.clauseText}>
          • <Text style={styles.bold}>Local</Text> News by registered reporters.{"\n"}
          • <Text style={styles.bold}>Business Offers & Promotions</Text> by verified businesses.{"\n"}
          • <Text style={styles.bold}>Job Listings</Text> by employers.{"\n"}
          • <Text style={styles.bold}>Buy & Sell Marketplace</Text> for products (peer-to-peer).{"\n"}
          • <Text style={styles.bold}>Property Listings</Text> by owners, builders, or agents.{"\n"}
          • <Text style={styles.bold}>Events & Announcements</Text> by local organizers.{"\n"}
          • <Text style={styles.bold}>Third-party advertisements</Text> including Google AdSense.{"\n"}
          • The App acts only as an <Text style={styles.bold}>intermediary</Text> and does not control, endorse, or guarantee any user-generated content or transactions.
          
          
        </Text>

        <Text style={styles.clauseTitle}>3. Account Registration</Text>
        <Text style={styles.clauseText}>
          • Users must register an account with accurate details.{"\n"}
          • You are responsible for maintaining confidentiality of credentials and all activity under your account.{"\n"}
          • We may suspend or terminate accounts for misuse, unlawful activity, or non-compliance.{"\n"}
        </Text>

        <Text style={styles.clauseTitle}>4. Content & Listing Policy</Text>
        <Text style={styles.clauseTitle2}>Users agree:</Text>
        <Text style={styles.clauseText}>
          1. To only post content (news, jobs, products, offers, events, properties) that is truthful, lawful, and accurate.{"\n"}
          2. To ensure they hold all rights, licenses, consents for such content.{"\n"}
          3. Not to post:{"\n"}
          • Counterfeit, stolen, hazardous, or restricted items.{"\n"}
          • Misleading, fraudulent, defamatory, obscene, or unlawful content.{"\n"}
          • Jobs that are exploitative, discriminatory, or misleading.{"\n"}
          • Property listings without valid ownership/authority documents (as per RERA).{"\n"}
          • Ullamcorper suspendisse aenean leo pharetra in sit semper.{"\n"}
          4. By posting, you grant the Platform a <Text style={styles.bold}>worldwide, royalty-free, transferable license</Text> to use, display, and promote your content.{"\n"}
        </Text>
        
        <Text style={styles.clauseTitle2}>Users agree:</Text>
        <Text style={styles.clauseText}>
          1. To only post content (news, jobs, products, offers, events, properties) that is truthful, lawful, and accurate.{"\n"}
          2. To ensure they hold all rights, licenses, consents for such content.{"\n"}
          3. Not to post:{"\n"}
          • Counterfeit, stolen, hazardous, or restricted items.{"\n"}
          • Misleading, fraudulent, defamatory, obscene, or unlawful content.{"\n"}
          • Jobs that are exploitative, discriminatory, or misleading.{"\n"}
          • Property listings without valid ownership/authority documents (as per RERA).{"\n"}
          • Ullamcorper suspendisse aenean leo pharetra in sit semper.{"\n"}
        </Text>

        <Text style={styles.clauseTitle}>5. User Obligations & Conduct</Text>
        <Text style={styles.clauseTitle2}>Users must not:</Text>
        <Text style={styles.clauseText}>
          • Impersonate others or misrepresent affiliation.{"\n"}
          • Harass, defraud, spam, or mislead other users.{"\n"}
          • Upload viruses, automated bots, or scraping tools.{"\n"}
          • Manipulate listings, prices, or transactions.{"\n"}
          • Post outside relevant categories or duplicate spam listings.{"\n"}
        </Text>

        <Text style={styles.clauseTitle}>Transactions & Payments</Text>
        <Text style={styles.clauseText}>
          • The Platform does not own, control, or guarantee any item, job, property, or offer listed by users.{"\n"}
          • Transactions are strictly between users (buyers/sellers, employers/employees, landlords/tenants).{"\n"}
          • The Platform is not liable for delivery, quality, refunds, employment terms, or disputes.{"\n"}
          • Users must independently verify the authenticity of listings before making payments or commitments.{"\n"}
        </Text>

        <Text style={styles.clauseTitle}>7. Advertisements</Text>
        <Text style={styles.clauseText}>
          • Ads may be displayed through Google AdSense and third-party networks.{"\n"}
          • The Platform is not responsible for the content, claims, or dealings arising from external advertisements.{"\n"}
        </Text>

        <Text style={styles.clauseTitle}>8. Special Categories</Text>
        <Text style={styles.clauseText}>
          • <Text style={styles.bold}>Jobs:</Text> Employers must comply with Indian labor laws. Job seekers must verify authenticity.{"\n"}
          • <Text style={styles.bold}>Properties:</Text> Listers must provide valid ownership/title deeds, approvals, and comply with RERA and local laws. Buyers must independently verify.{"\n"}
          • <Text style={styles.bold}>Buy & Sell:</Text> Only legal products may be listed. Users must inspect items before purchase.{"\n"}
          • <Text style={styles.bold}>Offers/Promotions:</Text> Must be genuine, time-bound, and not misleading.{"\n"}
          • <Text style={styles.bold}>News/Events:</Text> Contributors are responsible for factual accuracy.{"\n"}
        </Text>

        <Text style={styles.clauseTitle}>9. Paid Services</Text>
        <Text style={styles.clauseText}>
          The Platform may offer premium visibility (featured ads, priority listings, etc.) for a fee. Paid services are non-refundable except as per Platform’s policy.{"\n"}
        </Text>

        <Text style={styles.clauseTitle}>10. Intellectual Property</Text>
        <Text style={styles.clauseText}>
          All Platform design, text, graphics, logos, and features are owned/licensed by the Company. Users may not copy, distribute, or exploit the Platform except as permitted.{"\n"}
        </Text>

        <Text style={styles.clauseTitle}>11. Intermediary Liability Disclaimer</Text>
        <Text style={styles.clauseText}>
          • We operate strictly as an <Text style={styles.bold}>intermediary under Section 2(w) of the IT Act, 2000</Text> and the <Text style={styles.bold}>Intermediary Guidelines, 2021.</Text>{"\n"}
          • We do not verify or guarantee listings, transactions, or representations.{"\n"}
          • Responsibility for all content rests solely with the user who posts it.{"\n"}

        </Text>

        <Text style={styles.clauseTitle2}>12. Limitation of Liability
        </Text>
        <Text style={styles.clauseText}>
          1. The Platform is provided “as is” and “as available”. {"\n"}
          2. We disclaim liability for:{"\n"}
          • Accuracy, authenticity, or legality of listings.{"\n"}
          • Fraudulent, misleading, or unlawful user conduct.{"\n"}
          • Losses, damages, or disputes between users.{"\n"}
          3. Maximum liability, if any, shall not exceed the amount paid (if any) by a user to the Platform.{"\n"}
          4.The Company makes no representations or warranties of any kind, express or implied, including but not limited to warranties of accuracy, reliability, completeness, merchantability, fitness for a particular purpose, non-infringement, or availability. The Company does not warrant that the Platform will be uninterrupted, secure, error-free, or free from viruses or other harmful components. Users expressly acknowledge that they use the Platform solely at their own risk.{"\n"}
        </Text>
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Accept & Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default TermsConditions;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: 18, fontWeight: "600", color: "#000" },

  scrollArea: { paddingHorizontal: 16, marginTop: 10 },
  clauseTitle: { fontSize: 16, fontWeight: "bold", marginTop: 16, marginBottom: 8 },
  clauseText: {
    fontSize: 14,
    color: "#444",
    lineHeight: 22,
    marginBottom: 12,
  },
    clauseTitle2: { fontSize: 15, fontWeight: "bold", marginTop: 16, marginBottom: 8 },
    bold: { fontWeight: "bold",color:"#000" },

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
  button: {
    backgroundColor: "#2196F3",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
