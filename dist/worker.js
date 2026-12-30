import {pipeline,env} from './transformers.js'
env.allowLocalModels=false
env.backends.onnx.wasm.numThreads=1
let gen,prev=0
self.onmessage=async({data})=>{
 try{
 if(!gen)gen=await pipeline('text-generation','onnx-community/Qwen3-0.6B-ONNX',{device:'wasm',dtype:'q8',progress_callback:x=>{
 if(x.status==='progress'&&x.file.endsWith('.onnx')&&Date.now()-prev>250){prev=Date.now();postMessage({mb:Math.round(x.loaded/1e6)})}
 }})
 if(!data.prompt)return postMessage({ready:true})
 let messages=[{role:'system',content:'You are a professional assistant. Answer only in Persian. Be brief and specific. /no_think'},{role:'user',content:data.prompt+'\nپاسخ کوتاه به فارسی. /no_think'}]
 let text=gen.tokenizer.apply_chat_template(messages,{tokenize:false,add_generation_prompt:true,enable_thinking:false})
 if(!text.includes('</think>'))text+='<think>\n\n</think>\n\n'
 let [result]=await gen(text,{max_new_tokens:200,do_sample:false,repetition_penalty:1.13,return_full_text:false})
 let answer=result.generated_text.replace(/<think>[\s\S]*?<\/think>/g,'').trim()
 if(!answer)throw Error('empty')
 postMessage({answer})
 }catch(e){postMessage({error:String(e.message||e).slice(0,200)})}
}
