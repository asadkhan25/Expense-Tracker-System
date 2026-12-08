# 🔄 Project Flow & Architecture Explained (Asaan Alfaz Mein)

Yeh project **3 Main Hisson (Parts)** mein batan hua hai. Sochye jaise ek restaurant hota hai:
1.  **Frontend (Customer Area)**: Jahan user baithta hai aur order deta hai (React website).
2.  **Backend (Kitchen/Waiter)**: Jo order leta hai aur khana banata hai (Node.js API).
3.  **Database (Store Room)**: Jahan sab saman (data) store hota hai (PostgreSQL).

---

## 🏗️ 1. Technical Structure (Bana Kaisa Hai?)

### **A. Frontend (React + Vite)**
*   **Kaam**: Yeh woh screen hai jo aapko nazar aati hai.
*   **Role**: Jab aap koi button dabate hain (jaise "Add Expense"), yeh Frontend chupke se **Backend** ko ek message bhejta hai (API Request).

### **B. Backend (Node.js + Express)**
*   **Kaam**: Yeh "Brain" hai. Iska kaam hai Frontend ki baat sunna aur check karna.
*   **Security (JWT)**: Jab aap Login karte hain, Backend aapko ek digital "Entry Pass" (Token) deta hai. Agli baar har request ke saath Frontend yeh Pass dikhata hai taake Backend ko pata chale ke yeh AAP hain.

### **C. Database (PostgreSQL)**
*   **Kaam**: Yeh "Memory" hai. Yahan saara record save hota hai—aapke paise, transactions, categories, sab kuch tables ki shakal mein.

---

## 🔗 2. Connections (Kaun Kiske Saath Jura Hai?)

Is project mein har cheez ek doosre se connect hai. Main flow **Transactions** ke gird ghoomta hai.

### **1. User & Auth (Darwaza)**
*   Sab se pehle **User** aata hai.
*   Baaqi sab cheezein (Accounts, Transactions, Budgets) par `user_id` ka thappa laga hota hai. Iska matlab "Yeh data Sirf isi user ka hai".

### **2. Accounts (Paise Kahan Hain?)**
*   **Example**: Cash, Bank, Credit Card.
*   **Connection**: Har Transaction ko pata hona chahiye ke paise **KIS Account** se nikle ya kis mein aye.
    *   *Kharcha kiya?* -> Account balance kam hoga.
    *   *Salary aayi?* -> Account balance barhega.

### **3. Categories (Paisa Kyun Gaya?)**
*   **Example**: Food, Rent, Travel.
*   **Connection**: Har Transaction par ek **Category** ka label lagta hai.
*   **Kyun?**: Taake **Reports** bata sakein ke "Aapne Khane par kitna kharach kiya".

### **4. Transactions (Center Point)**
Yeh sabse ahem hai. Ek transaction in 3 cheezon ko jorni hai:
*   **Kisne kiya?** (User)
*   **Kahan se paisa kata?** (Account)
*   **Kis cheez par laga?** (Category)

### **5. Budgets (Control)**
*   **Role**: Yeh **Categories** par nazar rakhta hai.
*   **Logic**: Agar aapne "Food" ka Budget 5000 rakha hai, to System saari "Food" wali transactions ko jama karega. Agar total 5000 se oopar gaya -> **Alert!**

---

## 🔄 Complete Flow Example: "Biryani Khayi"

Imagine karein aapne "Add Transaction" form bhara:

1.  **Frontend**: Form data (Amount: 500, Type: Expense, Category: Food, Account: Cash) ko pack karta hai aur Backend ko bhejta hai.
2.  **Backend**:
    *   Check karta hai: "Kya User Logged in hai?" (Token check).
    *   Check karta hai: "Kya 'Cash' account mein 500 rupay hain bhi?"
    *   **Action**: Database mein Transaction save karta hai **AUR** Cash Account ka balance 500 rupay kam (update) kar deta hai.
3.  **Database**: Save hone ke baad "Success" bolta hai.
4.  **Frontend**: Screen refresh hoti hai.
    *   **Dashboard**: Naye charts mangwata hai.
    *   **Goal Progress**: Check karta hai ke saving kam to nahi hui.

---

## 🎯 Summary
*   **Frontend** sirf dikhane ke liye hai.
*   **Backend** saara hisaab kitaab (Logic) sambhalta hai.
*   **Database** sab yaad rakhta hai.
*   **Transactions** wo dhaaga hai jo Accounts aur Categories ko baandh kar rakhta hai.
