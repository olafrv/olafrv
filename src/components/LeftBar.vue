<script setup>
import { ref } from 'vue';
import { useSnackStore } from '@/stores/SnackBar';
import {
   mdiHomeCity, mdiLinkedin, mdiGithub,
   mdiPaperclip, mdiTrafficLight, mdiChevronLeft, mdiSoccer
} from '@mdi/js';
 
const drawer = ref(true);
const rail = ref(true);
const menuEntries = ref([
  { title: 'Home', icon: mdiHomeCity, path: '/' },
  { title: 'Quiniela', icon: mdiSoccer, path: 'https://app.olafrv.com/futbol/' },
  { title: 'Resume', icon: mdiLinkedin, path: 'https://www.linkedin.com/in/olafrv' },
  { title: 'Projects', icon: mdiGithub, path: 'https://github.com/olafrv' },
  { title: 'Articles', icon: mdiPaperclip, path: '/articles' },
  { title: 'Status', icon: mdiTrafficLight, path: 'https://status.olafrv.com/' },
]);
const store = useSnackStore()
const { setVisible, setText } = store

// Is this menu entry a link to another website (not a page of this site)?
function isExternalLink(menuEntry) {
  return menuEntry.path.startsWith('http');
}

// The link attributes for one menu entry. Every entry renders as a real
// <a href> so search engines can follow it:
// - a page of this site uses `to`, so the Vue router handles it;
// - another website uses `href` and opens in a new tab.
function linkAttributes(menuEntry) {
  if (isExternalLink(menuEntry)) {
    return { href: menuEntry.path, target: '_blank', rel: 'noopener' };
  }
  return { to: menuEntry.path };
}

// The link itself does the navigation; this only shows a notice when a
// new tab opens.
function onMenuEntryClick(menuEntry) {
  if (isExternalLink(menuEntry)) {
    setText("Opened new tab to: " + menuEntry.path)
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
        v-for="menuEntry in menuEntries"
        :key="menuEntry.title"
        :prepend-icon="menuEntry.icon"
        :title="menuEntry.title"
        :value="menuEntry.path"
        v-bind="linkAttributes(menuEntry)"
        @click="onMenuEntryClick(menuEntry)"
      ></v-list-item>
    </v-list>
  </v-navigation-drawer>
</template>
