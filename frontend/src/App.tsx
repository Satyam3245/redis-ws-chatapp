import './App.css'
import { Flex, Text, Button } from "@radix-ui/themes";

function App() {

  return (
    <>
      <Flex gap="2" align="center">
        <Button size="2" radius='full' color='red' variant='surface'>Edit Profile</Button>
        <Button size="2" radius='large' color='blue' variant='solid'>Edit Profile</Button>
        <Button size="2" radius='small' color='orange' variant='soft'>Edit Profile</Button>
		  </Flex>
    </>
  )
}

export default App
