<script setup>
import { ref , onMounted } from 'vue'
import axios from 'axios';

const articles = ref([]);
onMounted(()=>{
    const file = '/blog/articles.json'
    axios.get(file).then(function (response){
        articles.value = [...response.data].sort((a, b) => b.year - a.year);
    })
})
</script>
<template>
    <v-container>
        <h1 class="text-h5 mb-4">Articles and slides</h1>
        <!-- A plain list (not v-virtual-scroll) so every article is a real
             <a href> in the DOM that crawlers can discover. -->
        <v-list>
            <v-list-item
                v-for="item in articles"
                :key="item.id"
                :href="`/article?id=${item.id}`"
                target="_blank"
            >
                <v-avatar>
                    <v-img :src="`/blog/img/${item.img}`" :alt="item.title"></v-img>
                </v-avatar>
                &nbsp;
                {{ item.title }}
            </v-list-item>
        </v-list>
    </v-container>
</template>
