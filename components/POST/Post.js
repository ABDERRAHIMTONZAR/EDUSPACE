import React from 'react'
import TopnavbarPost from './TopnavbarPost'
import { View } from 'react-native'
import PostList from './PostList'
import Footer from '../LIVE/ReutilisableComponents/Footer'

export default function Post() {
  return (
    <View style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
      <TopnavbarPost />
      <PostList />
      <Footer messageColor="#4CC9FE"/>
    </View>
  )
}
