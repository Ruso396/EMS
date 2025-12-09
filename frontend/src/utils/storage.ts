import AsyncStorage from "@react-native-async-storage/async-storage";

export const storage = {
  async getUser() {
    const json = await AsyncStorage.getItem("user");
    return json ? JSON.parse(json) : null;
  },

  async setUser(user: any) {
    await AsyncStorage.setItem("user", JSON.stringify(user));
  },

  async clear() {
    await AsyncStorage.clear();
  }
};
