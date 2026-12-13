<script setup>
import { ref } from 'vue';
import { useSnackStore } from '@/stores/SnackBar';
import {
   mdiHomeCity, mdiLinkedin, mdiGithub,
   mdiPaperclip, mdiTrafficLight, mdiChevronLeft, mdiSoccer
} from '@mdi/js';
 
const drawer = ref(true);
const rail = ref(true);
const items = ref([
  { title: 'Home', icon: mdiHomeCity, path: '/' },
  { title: 'Quiniela', icon: mdiSoccer, path: 'https://app.olafrv.com/futbol/' },
  { title: 'Resume', icon: mdiLinkedin, path: 'https://www.linkedin.com/in/olafrv' },
  { title: 'Projects', icon: mdiGithub, path: 'https://github.com/olafrv' },
  { title: 'Articles', icon: mdiPaperclip, path: '/articles' },
  { title: 'Status', icon: mdiTrafficLight, path: 'https://status.olafrv.com/' },
]);
const store = useSnackStore()
const { setVisible, setText } = store

const isExternal = (item) => item.path.startsWith('http');

// Items render as real <a href> links so crawlers can follow them; external
// ones open in a new tab via target="_blank". This only shows the notice.
function onClick(item) {
  if (isExternal(item)) {
    setText("Opened new tab to: " + item.path)
    setVisible(true)
  }
}
</script>

<template>
  <v-navigation-drawer
    v-model="drawer"
    :rail="rail"
    permanent
    @click="rail = false"
  >
    <v-list nav density="compact">
      <v-list-item nav>
        <template v-slot:prepend>
          <v-avatar
            image="https://avatars.githubusercontent.com/u/987499?s=48&v=4"
            size="32"
          ></v-avatar>
          &nbsp;&nbsp;&nbsp;olafrv.com
        </template>
        <template v-slot:append>
          <v-btn
            variant="text"
            :icon="mdiChevronLeft"
            @click.stop="rail = !rail"
          ></v-btn>
        </template>
      </v-list-item>
    </v-list>
    <v-divider></v-divider>
    <v-list nav density="compact">
      <v-list-item
        nav
        :prepend-icon="item.icon"
        :title="item.title"
        :value="item.path"
        :to="isExternal(item) ? undefined : item.path"
        :href="isExternal(item) ? item.path : undefined"
        :target="isExternal(item) ? '_blank' : undefined"
        :rel="isExternal(item) ? 'noopener' : undefined"
        v-for="item in items"
        :key="item.title"
        @click="onClick(item)"
      ></v-list-item>
    </v-list>
  </v-navigation-drawer>
</template>
