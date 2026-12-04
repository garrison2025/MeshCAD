import Module from "./vendor/manifold/manifold.js";
import {solidOperation} from "./solid.mjs";
self.onmessage=async e=>{try{const {mesh,op,args}=e.data;postMessage({value:await solidOperation(Module,mesh,op,args)})}catch(error){postMessage({error:error?.message||String(error)})}};
