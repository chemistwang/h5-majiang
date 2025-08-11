import { create } from "zustand";
import { persist } from "zustand/middleware";
import request from "../utils/request";

const useAuthStore = create(
  persist(
    (set, get) => ({
      // 状态
      isAuthenticated: false,
      admin: null,
      token: null,

      // 登录
      login: async (credentials) => {
        try {
          const response = await request.post("/admin/login", credentials);
          const { token, admin } = response.data.data;

          set({
            isAuthenticated: true,
            admin,
            token,
          });

          return { success: true };
        } catch (error) {
          const message = error.response?.data?.message || "登录失败";
          return { success: false, message };
        }
      },

      // 登出
      logout: () => {
        set({
          isAuthenticated: false,
          admin: null,
          token: null,
        });
      },

      // 初始化
      initialize: () => {
        // Token handling is now done in the request interceptor
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        admin: state.admin,
        token: state.token,
      }),
    }
  )
);

export { useAuthStore };
