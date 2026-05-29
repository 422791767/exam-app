import { defineStore } from "pinia";
import { storage } from "@/common/utils/storage";
import { useAuthStore } from "@/modules/auth";

function getUserKey() {
  const auth = useAuthStore();
  return auth.isLoggedIn ? `collect_${auth.username}` : "collect_guest";
}

export const useCollectionStore = defineStore("collection", {
  state: () => ({
    items: [],
  }),

  actions: {
    load() {
      const key = getUserKey();
      this.items = storage.get(key) || [];
    },

    toggle(question) {
      if (!question || !question.id) return;
      const idx = this.items.findIndex((item) => item.id === question.id);
      if (idx > -1) {
        this.items.splice(idx, 1);
      } else {
        this.items.push(question);
      }
      this.save();
    },

    isCollected(questionId) {
      return this.items.some((item) => item.id === questionId);
    },

    remove(id) {
      this.items = this.items.filter((item) => item.id !== id);
      this.save();
    },

    save() {
      const key = getUserKey();
      storage.set(key, this.items);
    },
  },
});
