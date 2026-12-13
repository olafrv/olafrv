<script setup>
import { mdiAlert } from '@mdi/js';
</script>

<template>
  <v-container>
    <v-alert :icon="mdiAlert" color="info" title="Page not found">
      Go back to the <router-link to="/">home page</router-link> or the
      <router-link to="/articles">articles</router-link>.
    </v-alert>
  </v-container>
</template>
