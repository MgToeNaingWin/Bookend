import { Stack, useRouter, useSegments } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import SafeArea from "../../components/safeScreen"
import { StatusBar } from "expo-status-bar";
import {useAuthStore} from "./store/authStore"
import { useEffect } from "react";

export default function RootLayout() {
  const router = useRouter();
  const segements = useSegments();
  const {user, checkAuth , token } = useAuthStore();

  useEffect( ()=> {
    checkAuth()
  }, []);

  //Handle the Navigation
  useEffect( () =>{
    const  inAuthScreen = segements[0] === "(auth)";
    const  isSignUp = user && token;
    if(!isSignUp &&  !inAuthScreen){
      router.replace("/(auth)");
    }else if(isSignUp &&  inAuthScreen){
       router.replace("/(tabs)")
    }
  },[user, token, segements]);

  return (
    <SafeAreaProvider>
      <SafeArea>
      <Stack screenOptions={{headerShown : false}}>
      <Stack.Screen name="(tabs)"></Stack.Screen>
      <Stack.Screen name="(auth)"></Stack.Screen> 
    </Stack>
      </SafeArea>
      <StatusBar></StatusBar>
    </SafeAreaProvider>

  );
}
