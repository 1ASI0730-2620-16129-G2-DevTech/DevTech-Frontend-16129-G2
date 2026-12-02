<script setup>
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import useIamStore from "@/iam/application/iam.store.js";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const authentication = useIamStore();
const email = ref("");
const password = ref("");

async function submit() {
  const signedIn = await authentication.signIn(email.value, password.value);
  if (signedIn) {
    // Return to the page the guard sent the user away from, or to the dashboard.
    const redirect = typeof route.query.redirect === "string" && route.query.redirect.startsWith("/")
        ? route.query.redirect
        : { name: "home" };
    await router.push(redirect);
  }
}
</script>

<template>
  <section class="login-page">
    <form class="login-card" @submit.prevent="submit">
      <h1>{{ t("login.title") }}</h1>
      <p>{{ t("login.description") }}</p>
      <p v-if="route.query.registered" class="login-success" role="status">
        {{ t("login.registration-success") }}
      </p>

      <label for="email">{{ t("login.email") }}</label>
      <input
          id="email"
          v-model.trim="email"
          type="email"
          autocomplete="username"
          required
      />

      <label for="password">{{ t("login.password") }}</label>
      <input
          id="password"
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
      />

      <p v-if="authentication.error" class="login-error" role="alert">
        {{ t(authentication.error) }}
      </p>

      <button type="submit" :disabled="authentication.loading">
        {{ authentication.loading ? t("login.submitting") : t("login.submit") }}
      </button>

      <p class="register-link">
        {{ t("login.no-account") }}
        <router-link to="/register">{{ t("login.register") }}</router-link>
      </p>
      <p class="register-link">
        <router-link to="/password-recovery">{{ t("login.forgot-password") }}</router-link>
      </p>

      <small>{{ t("login.demo-hint") }}</small>
      <small><strong>{{ t("login.demo-segment-2") }}</strong></small>
      <small><strong>{{ t("login.demo-user") }}</strong> {{ t("login.demo-segment-2-user") }}</small>
      <small><strong>{{ t("login.demo-password") }}</strong> {{ t("login.demo-segment-2-password") }}</small>
      <small><strong>{{ t("login.demo-segment-1") }}</strong></small>
      <small><strong>{{ t("login.demo-user") }}</strong> {{ t("login.demo-segment-1-user") }}</small>
      <small><strong>{{ t("login.demo-password") }}</strong> {{ t("login.demo-segment-1-password") }}</small>
    </form>
  </section>
</template>

<style scoped>
.login-page {
  display: grid;
  min-height: 70vh;
  place-items: center;
  padding: 2rem;
}

.login-card {
  display: flex;
  width: min(100%, 28rem);
  flex-direction: column;
  gap: 0.8rem;
  padding: 2rem;
  border: 1px solid var(--wt-border);
  border-radius: 1rem;
  background: var(--wt-white);
  box-shadow: 0 1rem 2.5rem rgb(11 25 44 / 8%);
}

.login-card h1,
.login-card p {
  margin: 0;
}

.register-link {
  text-align: center;
}

.register-link a {
  color: var(--wt-secondary);
  font-weight: 600;
}

.login-card label {
  margin-top: 0.5rem;
  font-weight: 600;
}

.login-card input {
  min-height: 2.8rem;
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--wt-border);
  border-radius: 0.5rem;
  font: inherit;
}

.login-card button {
  min-height: 2.8rem;
  margin-top: 0.7rem;
  border: 0;
  border-radius: 0.5rem;
  background: var(--wt-primary);
  color: var(--wt-white);
  cursor: pointer;
  font: inherit;
  font-weight: 600;
}

.login-card button:disabled {
  cursor: wait;
  opacity: 0.7;
}

.login-error {
  color: var(--wt-danger);
}

.login-success {
  color: var(--wt-success);
}

.login-card small {
  color: #52647e;
}
</style>
