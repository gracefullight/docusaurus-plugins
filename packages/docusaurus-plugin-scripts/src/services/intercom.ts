import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin, js, url } from "../define-tag-plugin";

export interface IntercomOptions {
  appId: string;
}

export type PluginOptions = IntercomOptions;

export type Options = Partial<PluginOptions>;

export const intercom = defineTagPlugin({
  key: "intercom",
  name: "@gracefullight/docusaurus-plugin-scripts/intercom",
  preconnect: "https://widget.intercom.io",
  schema: Joi.object<IntercomOptions>({
    appId: Joi.string().required(),
  }),
  tags: (options) => [
    {
      innerHTML: js`window.intercomSettings = {
              app_id: ${options.appId}
            };
            (function(){
              var w=window;var ic=w.Intercom;
              if(typeof ic==="function"){
                ic('reattach_activator');
                ic('update',w.intercomSettings);
              }else{
                var d=document;
                var i=function(){
                  i.c(arguments);
                };
                i.q=[];
                i.c=function(args){i.q.push(args);};
                w.Intercom=i;
                var l=function(){
                  var s=d.createElement('script');
                  s.type='text/javascript';
                  s.async=true;
                  s.src=${url`https://widget.intercom.io/widget/${options.appId}`};
                  var x=d.getElementsByTagName('script')[0];
                  x.parentNode.insertBefore(s, x);};
                  if(document.readyState==='complete'){l();}
                  else if(w.attachEvent){w.attachEvent('onload',l);}
                  else{w.addEventListener('load',l,false);
                }
              }
            })();`,
      tagName: "script",
    },
  ],
});

export default intercom.plugin;

export const validateOptions = intercom.validateOptions;
