function t(t,e,i,s){var r,o=arguments.length,n=o<3?e:null===s?s=Object.getOwnPropertyDescriptor(e,i):s;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)n=Reflect.decorate(t,e,i,s);else for(var a=t.length-1;a>=0;a--)(r=t[a])&&(n=(o<3?r(n):o>3?r(e,i,n):r(e,i))||n);return o>3&&n&&Object.defineProperty(e,i,n),n}"function"==typeof SuppressedError&&SuppressedError;const e=globalThis,i=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),r=new WeakMap;let o=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(i&&void 0===t){const i=void 0!==e&&1===e.length;i&&(t=r.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&r.set(e,t))}return t}toString(){return this.cssText}};const n=(t,...e)=>{const i=1===t.length?t[0]:e.reduce((e,i,s)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+t[s+1],t[0]);return new o(i,t,s)},a=i?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const i of t.cssRules)e+=i.cssText;return(t=>new o("string"==typeof t?t:t+"",void 0,s))(e)})(t):t,{is:l,defineProperty:c,getOwnPropertyDescriptor:h,getOwnPropertyNames:d,getOwnPropertySymbols:p,getPrototypeOf:u}=Object,m=globalThis,g=m.trustedTypes,f=g?g.emptyScript:"",b=m.reactiveElementPolyfillSupport,v=(t,e)=>t,x={toAttribute(t,e){switch(e){case Boolean:t=t?f:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let i=t;switch(e){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t)}catch(t){i=null}}return i}},$=(t,e)=>!l(t,e),y={attribute:!0,type:String,converter:x,reflect:!1,useDefault:!1,hasChanged:$};Symbol.metadata??=Symbol("metadata"),m.litPropertyMetadata??=new WeakMap;let w=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=y){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const i=Symbol(),s=this.getPropertyDescriptor(t,i,e);void 0!==s&&c(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){const{get:s,set:r}=h(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:s,set(e){const o=s?.call(this);r?.call(this,e),this.requestUpdate(t,o,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??y}static _$Ei(){if(this.hasOwnProperty(v("elementProperties")))return;const t=u(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(v("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(v("properties"))){const t=this.properties,e=[...d(t),...p(t)];for(const i of e)this.createProperty(i,t[i])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const i=this._$Eu(t,e);void 0!==i&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const i=new Set(t.flat(1/0).reverse());for(const t of i)e.unshift(a(t))}else void 0!==t&&e.push(a(t));return e}static _$Eu(t,e){const i=e.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,s)=>{if(i)t.adoptedStyleSheets=s.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const i of s){const s=document.createElement("style"),r=e.litNonce;void 0!==r&&s.setAttribute("nonce",r),s.textContent=i.cssText,t.appendChild(s)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){const i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(void 0!==s&&!0===i.reflect){const r=(void 0!==i.converter?.toAttribute?i.converter:x).toAttribute(e,i.type);this._$Em=t,null==r?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(t,e){const i=this.constructor,s=i._$Eh.get(t);if(void 0!==s&&this._$Em!==s){const t=i.getPropertyOptions(s),r="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:x;this._$Em=s;const o=r.fromAttribute(e,t.type);this[s]=o??this._$Ej?.get(s)??o,this._$Em=null}}requestUpdate(t,e,i,s=!1,r){if(void 0!==t){const o=this.constructor;if(!1===s&&(r=this[t]),i??=o.getPropertyOptions(t),!((i.hasChanged??$)(r,e)||i.useDefault&&i.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,i))))return;this.C(t,e,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:r},o){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??e??this[t]),!0!==r||void 0!==o)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),!0===s&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,i]of t){const{wrapped:t}=i,s=this[e];!0!==t||this._$AL.has(e)||void 0===s||this.C(e,void 0,i,s)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[v("elementProperties")]=new Map,w[v("finalized")]=new Map,b?.({ReactiveElement:w}),(m.reactiveElementVersions??=[]).push("2.1.2");const _=globalThis,k=t=>t,A=_.trustedTypes,S=A?A.createPolicy("lit-html",{createHTML:t=>t}):void 0,C="$lit$",E=`lit$${Math.random().toFixed(9).slice(2)}$`,z="?"+E,P=`<${z}>`,M=document,O=()=>M.createComment(""),U=t=>null===t||"object"!=typeof t&&"function"!=typeof t,T=Array.isArray,R="[ \t\n\f\r]",N=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,H=/-->/g,j=/>/g,L=RegExp(`>|${R}(?:([^\\s"'>=/]+)(${R}*=${R}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),D=/'/g,W=/"/g,I=/^(?:script|style|textarea|title)$/i,F=t=>(e,...i)=>({_$litType$:t,strings:e,values:i}),B=F(1),q=F(2),G=Symbol.for("lit-noChange"),V=Symbol.for("lit-nothing"),K=new WeakMap,J=M.createTreeWalker(M,129);function Y(t,e){if(!T(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==S?S.createHTML(e):e}const Z=(t,e)=>{const i=t.length-1,s=[];let r,o=2===e?"<svg>":3===e?"<math>":"",n=N;for(let e=0;e<i;e++){const i=t[e];let a,l,c=-1,h=0;for(;h<i.length&&(n.lastIndex=h,l=n.exec(i),null!==l);)h=n.lastIndex,n===N?"!--"===l[1]?n=H:void 0!==l[1]?n=j:void 0!==l[2]?(I.test(l[2])&&(r=RegExp("</"+l[2],"g")),n=L):void 0!==l[3]&&(n=L):n===L?">"===l[0]?(n=r??N,c=-1):void 0===l[1]?c=-2:(c=n.lastIndex-l[2].length,a=l[1],n=void 0===l[3]?L:'"'===l[3]?W:D):n===W||n===D?n=L:n===H||n===j?n=N:(n=L,r=void 0);const d=n===L&&t[e+1].startsWith("/>")?" ":"";o+=n===N?i+P:c>=0?(s.push(a),i.slice(0,c)+C+i.slice(c)+E+d):i+E+(-2===c?e:d)}return[Y(t,o+(t[i]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),s]};class X{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let r=0,o=0;const n=t.length-1,a=this.parts,[l,c]=Z(t,e);if(this.el=X.createElement(l,i),J.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(s=J.nextNode())&&a.length<n;){if(1===s.nodeType){if(s.hasAttributes())for(const t of s.getAttributeNames())if(t.endsWith(C)){const e=c[o++],i=s.getAttribute(t).split(E),n=/([.?@])?(.*)/.exec(e);a.push({type:1,index:r,name:n[2],strings:i,ctor:"."===n[1]?st:"?"===n[1]?rt:"@"===n[1]?ot:it}),s.removeAttribute(t)}else t.startsWith(E)&&(a.push({type:6,index:r}),s.removeAttribute(t));if(I.test(s.tagName)){const t=s.textContent.split(E),e=t.length-1;if(e>0){s.textContent=A?A.emptyScript:"";for(let i=0;i<e;i++)s.append(t[i],O()),J.nextNode(),a.push({type:2,index:++r});s.append(t[e],O())}}}else if(8===s.nodeType)if(s.data===z)a.push({type:2,index:r});else{let t=-1;for(;-1!==(t=s.data.indexOf(E,t+1));)a.push({type:7,index:r}),t+=E.length-1}r++}}static createElement(t,e){const i=M.createElement("template");return i.innerHTML=t,i}}function Q(t,e,i=t,s){if(e===G)return e;let r=void 0!==s?i._$Co?.[s]:i._$Cl;const o=U(e)?void 0:e._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),void 0===o?r=void 0:(r=new o(t),r._$AT(t,i,s)),void 0!==s?(i._$Co??=[])[s]=r:i._$Cl=r),void 0!==r&&(e=Q(t,r._$AS(t,e.values),r,s)),e}class tt{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??M).importNode(e,!0);J.currentNode=s;let r=J.nextNode(),o=0,n=0,a=i[0];for(;void 0!==a;){if(o===a.index){let e;2===a.type?e=new et(r,r.nextSibling,this,t):1===a.type?e=new a.ctor(r,a.name,a.strings,this,t):6===a.type&&(e=new nt(r,this,t)),this._$AV.push(e),a=i[++n]}o!==a?.index&&(r=J.nextNode(),o++)}return J.currentNode=M,s}p(t){let e=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}}class et{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=V,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=Q(this,t,e),U(t)?t===V||null==t||""===t?(this._$AH!==V&&this._$AR(),this._$AH=V):t!==this._$AH&&t!==G&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>T(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==V&&U(this._$AH)?this._$AA.nextSibling.data=t:this.T(M.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:i}=t,s="number"==typeof i?this._$AC(t):(void 0===i.el&&(i.el=X.createElement(Y(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{const t=new tt(s,this),i=t.u(this.options);t.p(e),this.T(i),this._$AH=t}}_$AC(t){let e=K.get(t.strings);return void 0===e&&K.set(t.strings,e=new X(t)),e}k(t){T(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let i,s=0;for(const r of t)s===e.length?e.push(i=new et(this.O(O()),this.O(O()),this,this.options)):i=e[s],i._$AI(r),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=k(t).nextSibling;k(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class it{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,r){this.type=1,this._$AH=V,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=r,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=V}_$AI(t,e=this,i,s){const r=this.strings;let o=!1;if(void 0===r)t=Q(this,t,e,0),o=!U(t)||t!==this._$AH&&t!==G,o&&(this._$AH=t);else{const s=t;let n,a;for(t=r[0],n=0;n<r.length-1;n++)a=Q(this,s[i+n],e,n),a===G&&(a=this._$AH[n]),o||=!U(a)||a!==this._$AH[n],a===V?t=V:t!==V&&(t+=(a??"")+r[n+1]),this._$AH[n]=a}o&&!s&&this.j(t)}j(t){t===V?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class st extends it{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===V?void 0:t}}class rt extends it{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==V)}}class ot extends it{constructor(t,e,i,s,r){super(t,e,i,s,r),this.type=5}_$AI(t,e=this){if((t=Q(this,t,e,0)??V)===G)return;const i=this._$AH,s=t===V&&i!==V||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,r=t!==V&&(i===V||s);s&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class nt{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){Q(this,t)}}const at=_.litHtmlPolyfillSupport;at?.(X,et),(_.litHtmlVersions??=[]).push("3.3.3");const lt=globalThis;class ct extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,i)=>{const s=i?.renderBefore??e;let r=s._$litPart$;if(void 0===r){const t=i?.renderBefore??null;s._$litPart$=r=new et(e.insertBefore(O(),t),t,void 0,i??{})}return r._$AI(t),r})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return G}}ct._$litElement$=!0,ct.finalized=!0,lt.litElementHydrateSupport?.({LitElement:ct});const ht=lt.litElementPolyfillSupport;ht?.({LitElement:ct}),(lt.litElementVersions??=[]).push("4.2.2");const dt=t=>(e,i)=>{void 0!==i?i.addInitializer(()=>{customElements.define(t,e)}):customElements.define(t,e)},pt={attribute:!0,type:String,converter:x,reflect:!1,hasChanged:$},ut=(t=pt,e,i)=>{const{kind:s,metadata:r}=i;let o=globalThis.litPropertyMetadata.get(r);if(void 0===o&&globalThis.litPropertyMetadata.set(r,o=new Map),"setter"===s&&((t=Object.create(t)).wrapped=!0),o.set(i.name,t),"accessor"===s){const{name:s}=i;return{set(i){const r=e.get.call(this);e.set.call(this,i),this.requestUpdate(s,r,t,!0,i)},init(e){return void 0!==e&&this.C(s,void 0,t,e),e}}}if("setter"===s){const{name:s}=i;return function(i){const r=this[s];e.call(this,i),this.requestUpdate(s,r,t,!0,i)}}throw Error("Unsupported decorator location: "+s)};function mt(t){return(e,i)=>"object"==typeof i?ut(t,e,i):((t,e,i)=>{const s=e.hasOwnProperty(i);return e.constructor.createProperty(i,t),s?Object.getOwnPropertyDescriptor(e,i):void 0})(t,e,i)}function gt(t){return mt({...t,state:!0,attribute:!1})}const ft={title:"Homelab",entity:"sensor.homelab_check_homelab_status",stale_hours:26,sparklines:!0,blocks:3,internet:{latency:"sensor.ucg_phat_cloudflare_wan_latency",status:"sensor.ucg_phat_state"},proxmox:{cpu:"sensor.proxmox_cpu_usage",memory:"sensor.proxmox_memory_usage_percentage",status:"binary_sensor.proxmox_status"},gateway:{name:"UCG Ultra",temp:"sensor.ucg_phat_ucg_phat_cpu_temperature",cpu:"sensor.ucg_phat_cpu_utilization",clients:"sensor.ucg_phat_clients",status:"sensor.ucg_phat_state"},remote:{name:"Dobro",temp:"sensor.gateway_lite_gateway_lite_cpu_temperature",cpu:"sensor.gateway_lite_cpu_utilization",clients:"sensor.gateway_lite_clients",status:"sensor.gateway_lite_state"}},bt=(t,...e)=>e.some(e=>t.id.startsWith(e)),vt=(t,...e)=>e.includes(t.id),xt=[{key:"services",title:"Servicii",icon:"mdi:puzzle-outline",match:t=>vt(t,"ha","z2m","frigate")||bt(t,"cam_","det_")},{key:"storage",title:"Stocare",icon:"mdi:harddisk",match:t=>bt(t,"store_","smart_")||vt(t,"rootfs","frigate_disk")},{key:"host",title:"Host Proxmox",icon:"mdi:chip",match:t=>vt(t,"mem","swap","oom","systemd","cpu_temp","vzdump")}];function $t(t){const e=t.title.match(/^(?:VM|LXC) \d+ (.+)$/);return e?e[1]:t.title.replace(/^Storage /,"").replace(/^Camera /,"").replace(/^Detector /,"detector ").replace(/ host$/,"").replace(/^Servicii systemd$/,"systemd")}const yt={ok:0,warn:1,crit:2},wt=t=>t.reduce((t,e)=>yt[e.status]>yt[t]?e.status:t,"ok"),_t=new Set(["unavailable","unknown",""]),kt=new Set(["connected","online","on"]),At=new Set(["pending","upgrading","provisioning","adopting","heartbeat_missed"]);class St{constructor(t,e){this.hass=t,this.config=e}st(t){return t?this.hass.states[t]:void 0}num(t){const e=this.st(t);if(!e||_t.has(e.state))return;const i=parseFloat(e.state);return isNaN(i)?void 0:i}get registry(){return this.hass.entities}platformIds(t){const e=this.registry;return e?Object.keys(e).filter(i=>e[i].platform===t):Object.keys(this.hass.states)}ignored(t,e){const i=(this.config.ignore??[]).map(t=>String(t).toLowerCase().trim());return!!i.length&&(i.includes(t.toLowerCase())||!!e&&i.includes(e.toLowerCase()))}temp(t){const e=this.num(t);return void 0!==e&&Math.abs(e)>200?e/1e3:e}get internet(){return{...ft.internet,...this.config.internet}}get proxmox(){return{...ft.proxmox,...this.config.proxmox}}get gateway(){return{...ft.gateway,...this.config.gateway}}get remote(){return{...ft.remote,...this.config.remote}}watched(){const t=[this.config.entity||ft.entity,...Object.values(this.internet),...Object.values(this.proxmox),...Object.values(this.gateway),...Object.values(this.remote)];for(const e of this.guestIds())t.push(e,Ct(e),Et(e));for(const e of this.unifiIds())t.push(e,zt(e));return t.filter(t=>"string"==typeof t&&t.includes("."))}guestIds(){const t=this.config.guests;return Array.isArray(t)?t:this.platformIds("proxmoxve").filter(t=>/^binary_sensor\..+_status$/.test(t)&&!/^binary_sensor\.proxmox_(backup_)?status$/.test(t)&&!!this.hass.states[Ct(t)]&&!_t.has(this.hass.states[t]?.state??""))}guests(){return this.guestIds().map(t=>{const e=this.st(t);return{id:t,name:(e?.attributes.friendly_name??t).replace(/\s*status$/i,"").trim(),on:"on"===e?.state,cpu:this.num(Ct(t)),mem:this.num(Et(t))}}).filter(t=>!this.ignored(t.id,t.name)).sort((t,e)=>Number(t.on)-Number(e.on)||(e.cpu??0)-(t.cpu??0)||t.name.localeCompare(e.name))}unifiIds(){const t=this.config.unifi;return Array.isArray(t)?t:this.platformIds("unifi").filter(t=>/^sensor\..+_clients$/.test(t)&&!!this.hass.states[t]&&!_t.has(this.hass.states[t].state))}unifi(){return this.unifiIds().map(t=>{const e=this.st(t),i=e?.attributes.friendly_name??t,s=this.st(zt(t)),r=s?.state;return{id:t,name:i.replace(/\s*clients$/i,"").trim(),clients:this.num(t),state:r,status:s?Pt(r):"ok"}}).filter(t=>!this.ignored(t.id,t.name)&&!this.ignored(zt(t.id))).sort((t,e)=>yt[e.status]-yt[t.status]||(e.clients??0)-(t.clients??0))}report(){const t=this.st(this.config.entity||ft.entity);if(!t)return;const e=t.attributes,i=Array.isArray(e.checks)?e.checks:[],s=Array.isArray(e.problems)?e.problems:i.filter(t=>"ok"!==t.status&&!t.parent);return{ts:e.ts,overall:["ok","warn","crit"].includes(t.state)?t.state:"warn",problems:s.map(t=>({...t,source:"report"})),checks:i,history:Array.isArray(e.history)?e.history:[]}}when(t){if(!t)return{text:"fără raport",stale:!0};const e=new Date(t);if(isNaN(e.getTime()))return{text:t,stale:!1};const i=new Date,s=e.toLocaleTimeString("ro-RO",{hour:"2-digit",minute:"2-digit"}),r=t=>new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime(),o=Math.round((r(i)-r(e))/864e5);return{text:0===o?`azi ${s}`:1===o?`ieri ${s}`:`${e.toLocaleDateString("ro-RO",{day:"2-digit",month:"2-digit"})} ${s}`,stale:(i.getTime()-e.getTime())/36e5>(this.config.stale_hours??ft.stale_hours)}}siteDevices(t){const e=this.hass,i=new Set;if(!t||!e.entities||!e.devices)return i;const s=e.entities[t]?.device_id,r=new Set(s?e.devices[s]?.config_entries??[]:[]);if(!r.size)return i;for(const t of this.unifiIds()){const s=e.entities[t]?.device_id;s&&(e.devices[s]?.config_entries??[]).some(t=>r.has(t))&&i.add(t)}return i}since(t){const e=this.st(t)?.last_changed;if(!e)return"";const i=Math.max(0,Math.round((Date.now()-new Date(e).getTime())/6e4));if(i<60)return`de ${i} min`;const s=Math.round(i/60);return s<48?`de ${s} h`:`de ${Math.round(s/24)} zile`}stateText(t,e){const i=this.st(t)?.state;return!i||_t.has(i)?e:kt.has(i)?"conectat":Ot(i)}tiles(){const t=this.internet,e=this.num(t.latency),i=this.st(t.status)?Pt(this.st(t.status).state):"ok",s="crit"===i||!!t.latency&&void 0===e,r=s?"crit":void 0!==e&&e>100?"warn":i,o=this.proxmox,n="off"!==this.st(o.status)?.state,a=this.num(o.cpu),l=this.num(o.memory),c=n?void 0!==l&&l>=90?"warn":"ok":"crit";return[{key:"internet",label:"Internet",icon:"mdi:web",value:s&&void 0===e?"Offline":Ut(e),unit:void 0!==e?"ms":void 0,valueClass:s&&void 0===e?"bad":"",sub:`latență WAN · ${this.stateText(t.status,"WAN")}`,status:r,spark:t.latency},{key:"proxmox",label:"Proxmox",icon:"mdi:server",value:n?Ut(a):"Offline",unit:n&&void 0!==a?"% CPU":void 0,valueClass:n?"":"bad",sub:`RAM ${Ut(l)}%`,status:c,bar:l,spark:o.cpu},this.gatewayTile("gateway",this.gateway,"mdi:router-network"),this.gatewayTile("remote",this.remote,"mdi:office-building-marker-outline")]}gatewayTile(t,e,i){const s=this.st(e.status),r=s?Pt(s.state):"ok",o=this.temp(e.temp),n=this.num(e.cpu),a=this.num(e.clients),l=[];if(void 0!==n&&l.push(`CPU ${n.toFixed(0)}%`),void 0!==a&&l.push(`${a.toFixed(0)} clienți`),"remote"===t){void 0!==o&&l.unshift(`${o.toFixed(0)}°C`);const n=s?.state;return{key:t,label:e.name??"Remote",icon:i,value:"ok"===r?"Online":"warn"===r&&n?Ot(n):"Offline",valueClass:"ok"===r?"good":"warn"===r?"":"bad",sub:"crit"===r?[this.since(e.status),"nu răspunde"].filter(Boolean).join(" · "):l.join(" · ")||"Site Magic",status:r,spark:e.clients}}return{key:t,label:e.name??"Gateway",icon:i,value:"crit"===r?"Offline":Ut(o),unit:"crit"!==r&&void 0!==o?"°C":void 0,valueClass:"crit"===r?"bad":"",sub:"crit"===r?[this.since(e.status),"nu răspunde"].filter(Boolean).join(" · "):l.join(" · "),status:r,spark:e.temp}}liveProblems(t,e,i,s){const r=[],o=this.siteDevices(this.remote.status);for(const e of t){if("ok"===e.status)continue;const t={id:`live_${e.key}`,title:e.label,status:e.status,value:`${e.value}${e.unit?" "+e.unit:""}`,detail:e.sub,source:"live"};"proxmox"===e.key&&"Offline"!==e.value&&(t.title="RAM Proxmox",t.value=`${Ut(e.bar)}%`,t.detail="memorie host aproape plină"),"remote"===e.key&&(t.title=`${e.label} ${"crit"===e.status?"offline":e.value}`,t.detail=e.sub,t.effects=i.filter(t=>"ok"!==t.status&&o.has(t.id)&&t.id!==this.remote.clients).map(t=>`${t.name}: ${Ot(t.state??"offline")}`)),r.push(t)}const n=new Set((s?.problems??[]).filter(t=>t.id.startsWith("guest_")).map(t=>$t(t).toLowerCase()));for(const t of e.filter(t=>!t.on&&!n.has(t.name.toLowerCase())))r.push({id:`live_${t.id}`,title:`Guest ${t.name}`,status:"warn",value:"oprit",source:"live"});const a=new Set([this.gateway.clients,this.remote.clients]),l="crit"===t.find(t=>"remote"===t.key)?.status;for(const t of i.filter(t=>!("ok"===t.status||a.has(t.id)||l&&o.has(t.id))))r.push({id:`live_${t.id}`,title:t.name,status:t.status,value:Ot(t.state??"offline"),source:"live"});return r}build(){const t=this.tiles(),e=this.guests(),i=this.unifi(),s=this.report(),r=this.when(s?.ts),o=this.liveProblems(t,e,i,s),n=o.some(t=>"live_proxmox"===t.id),a=(s?.problems??[]).filter(t=>!(n&&"mem"===t.id)),l=[...o,...a].sort((t,e)=>yt[e.status]-yt[t.status]);s&&!r.stale||l.push({id:"report_stale",title:s?"Raportul zilnic nu s-a actualizat":"Lipsește raportul zilnic",status:"warn",value:s?r.text:"—",detail:s?"Verifică homelab-check.timer pe Proxmox.":`Nu găsesc ${this.config.entity||ft.entity}.`,source:"report"});const c=l.filter(t=>"crit"===t.status).length,h=l.filter(t=>"warn"===t.status).length;return{title:this.config.title??ft.title,tiles:t,guests:e,unifi:i,report:s,reportWhen:r,problems:l,nCrit:c,nWarn:h,sev:c?"crit":h?"warn":"ok"}}}function Ct(t){return t.replace(/^binary_sensor\./,"sensor.").replace(/_status$/,"_cpu_usage")}function Et(t){return t.replace(/^binary_sensor\./,"sensor.").replace(/_status$/,"_memory_usage_percentage")}function zt(t){return t.replace(/_clients$/,"_state")}function Pt(t){return void 0===t||kt.has(t)?"ok":At.has(t)?"warn":"crit"}const Mt={disconnected:"Offline",offline:"Offline",unavailable:"indisponibil",upgrading:"update",provisioning:"provizionare",pending:"în așteptare",heartbeat_missed:"fără semnal",adopting:"adoptare"};function Ot(t){return Mt[t]??t.replace(/_/g," ")}function Ut(t,e=0){return void 0===t?"—":t.toFixed(e)}const Tt=n`
  :host {
    --hc-accent: #4ecdc4;
    --hc-ok: #5dcaa5;
    --hc-warn: #f0b44c;
    --hc-crit: #ff5c5c;
    --hc-txt: #e8eef6;
    --hc-sub: #8aa0bd;
    --hc-title: #dbe6f3;
    --hc-surface: color-mix(in srgb, #9fb6d6 6%, transparent);
    --hc-surface-hi: color-mix(in srgb, #9fb6d6 10%, transparent);
    --hc-line: color-mix(in srgb, #9fb6d6 14%, transparent);
    --hc-border: #26425f;
    --hc-radius: 18px;
    --hc-tile-radius: 13px;
    --hc-gap: 7px;
    --st: var(--hc-ok);
  }
  :host([light]) {
    --hc-txt: var(--primary-text-color, #1c2733);
    --hc-sub: var(--secondary-text-color, #5b6b7d);
    --hc-title: var(--primary-text-color, #1c2733);
    --hc-border: var(--divider-color, #d5dee8);
    --hc-ok: #2fa57e;
    --hc-warn: #c98a12;
    --hc-crit: #d93838;
    --hc-surface: color-mix(in srgb, #3c5a80 5%, transparent);
    --hc-surface-hi: color-mix(in srgb, #3c5a80 8%, transparent);
    --hc-line: color-mix(in srgb, #3c5a80 12%, transparent);
  }
`,Rt=n`
  .sev-warn { --st: var(--hc-warn); }
  .sev-crit { --st: var(--hc-crit); }
  ha-icon { flex: none; }

  .badge {
    flex-shrink: 0; display: inline-flex; align-items: center; gap: 5px;
    padding: 5px 10px; border-radius: 999px; font: inherit; font-size: 12px; font-weight: 600;
    color: var(--st); background: color-mix(in srgb, var(--st) 14%, transparent);
    border: 1px solid color-mix(in srgb, var(--st) 35%, transparent);
    white-space: nowrap; cursor: pointer;
  }
  .badge:hover { background: color-mix(in srgb, var(--st) 22%, transparent); }
  .badge ha-icon { --mdc-icon-size: 15px; }

  /* tiles */
  .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--hc-gap); }
  .tile {
    background: var(--hc-surface); border-radius: var(--hc-tile-radius);
    padding: 9px 11px; min-width: 0; border: 1px solid transparent;
  }
  .tile.warn { border-color: color-mix(in srgb, var(--hc-warn) 45%, transparent); }
  .tile.crit { border-color: color-mix(in srgb, var(--hc-crit) 50%, transparent); }
  .tile-lbl { display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--hc-sub); }
  .tile-lbl ha-icon { --mdc-icon-size: 14px; }
  .tile-val { font-size: 19px; font-weight: 700; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tile-val .u { font-size: 0.55em; font-weight: 600; color: var(--hc-sub); margin-left: 3px; }
  .tile.warn .tile-val { color: var(--hc-warn); }
  .tile.crit .tile-val, .tile-val.bad { color: var(--hc-crit); }
  .tile-val.good { color: var(--hc-ok); }
  .tile-sub { font-size: 11px; color: var(--hc-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bar { display: block; height: 4px; border-radius: 2px; background: var(--hc-line); overflow: hidden; }
  .tile .bar { margin-top: 6px; }
  .bar i { display: block; height: 100%; border-radius: 2px; background: var(--hc-accent); }
  .bar i.warm { background: var(--hc-warn); }
  .bar i.hot { background: var(--hc-crit); }
  .spark { display: block; width: 100%; height: 20px; margin-top: 4px; overflow: visible; }
  .spark polyline { fill: none; stroke: var(--hc-accent); stroke-width: 1.4; stroke-linejoin: round; opacity: 0.85; }
  .spark.warn polyline { stroke: var(--hc-warn); }
  .spark.crit polyline { stroke: var(--hc-crit); }

  /* problems */
  .probs { display: grid; grid-template-columns: minmax(0, 1fr); gap: 5px; }
  .prob {
    display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 1px 9px; align-items: center;
    padding: 7px 10px; border-radius: 11px;
    background: color-mix(in srgb, var(--c) 9%, transparent);
    border: 1px solid color-mix(in srgb, var(--c) 32%, transparent);
  }
  .prob.warn { --c: var(--hc-warn); }
  .prob.crit { --c: var(--hc-crit); }
  .prob > ha-icon { --mdc-icon-size: 17px; color: var(--c); grid-row: span 3; align-self: start; margin-top: 1px; }
  .prob.compact { padding: 5px 9px; }
  .prob.compact > ha-icon { grid-row: auto; margin: 0; --mdc-icon-size: 15px; }
  .prob-title { font-size: 12.5px; font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .prob-val { font-size: 12.5px; font-weight: 600; color: var(--c); white-space: nowrap; }
  .prob-detail { grid-column: 2 / 4; font-size: 11.5px; color: var(--hc-sub); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .prob-effects { grid-column: 2 / 4; display: flex; flex-wrap: wrap; gap: 3px; margin-top: 3px; }
  .eff { font-size: 10.5px; padding: 1px 6px; border-radius: 5px; background: var(--hc-surface-hi); color: var(--hc-sub); }
  .src, .tag {
    font-size: 9.5px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase;
    padding: 1px 5px; border-radius: 5px; color: var(--hc-sub); background: var(--hc-surface-hi);
  }
  .src { margin-left: 6px; vertical-align: 1px; }
  .prob-more {
    display: flex; justify-content: space-between; align-items: center; gap: 8px;
    padding: 6px 10px; border-radius: 11px; border: 1px dashed var(--hc-line);
    font-size: 12px; color: var(--hc-sub);
  }
  .prob-more b { color: var(--hc-crit); font-weight: 600; }

  /* chips */
  .chips { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 5px; }
  .chip {
    display: flex; align-items: center; gap: 6px; min-width: 0;
    padding: 5px 8px; border-radius: 9px; background: var(--hc-surface); font-size: 12px;
    border: 1px solid transparent;
  }
  .chip.warn { border-color: color-mix(in srgb, var(--hc-warn) 45%, transparent); }
  .chip.crit { border-color: color-mix(in srgb, var(--hc-crit) 50%, transparent); }
  .dot { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--hc-ok); }
  .chip.warn .dot { background: var(--hc-warn); }
  .chip.crit .dot { background: var(--hc-crit); }
  .chip.more .dot { background: var(--hc-sub); }
  .chips > div:not(.chip) { display: contents; }
  .chips > div[hidden] { display: none !important; }
  .chip-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .chip-val { margin-left: auto; color: var(--hc-sub); white-space: nowrap; font-size: 11.5px; }
  .chip.warn .chip-val { color: var(--hc-warn); }
  .chip.crit .chip-val { color: var(--hc-crit); }

  /* blocks */
  .blk { border: 1px solid var(--hc-line); border-radius: 12px; padding: 8px 10px; min-width: 0; }
  .blk-head {
    display: flex; align-items: center; gap: 6px; margin-bottom: 6px;
    font-size: 11.5px; font-weight: 600; color: var(--hc-sub);
  }
  .blk-head ha-icon { --mdc-icon-size: 15px; }
  .blk-right { margin-left: auto; font-weight: 600; }
  .blk-right.ok { color: var(--hc-ok); }
  .blk-right.warn { color: var(--hc-warn); }
  .blk-right.crit { color: var(--hc-crit); }
  .bars { display: flex; flex-direction: column; gap: 5px; }
  .bar-row { display: grid; grid-template-columns: minmax(60px, 0.8fr) 1.6fr 36px; gap: 8px; align-items: center; font-size: 12px; }
  .bar-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .bar-val { text-align: right; color: var(--hc-sub); }
  .bar-row.warn .bar-val { color: var(--hc-warn); }
  .bar-row.crit .bar-val { color: var(--hc-crit); }
  .hist { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
  .hist-day { display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 10.5px; color: var(--hc-sub); min-width: 0; }
  .hist-day i { display: block; width: 100%; height: 16px; border-radius: 4px; background: color-mix(in srgb, var(--hc-ok) 55%, transparent); }
  .hist-day.warn i { background: color-mix(in srgb, var(--hc-warn) 70%, transparent); }
  .hist-day.crit i { background: color-mix(in srgb, var(--hc-crit) 75%, transparent); }
  .hist.detailed { grid-template-columns: minmax(0, 1fr); gap: 6px; }
  .hist.detailed .hist-day { display: grid; grid-template-columns: 14px 28px minmax(0, 1fr); align-items: center; gap: 8px; }
  .hist.detailed .hist-day i { height: 14px; }
  .hist-txt { font-size: 12px; color: var(--hc-txt); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .muted { color: var(--hc-sub); font-size: 12px; }
`,Nt=n`
  :host {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-width: 0;
    container-name: homelab-card;
    container-type: inline-size;
  }
  ha-card {
    background: var(--ha-card-background, var(--card-background-color, none));
    border: 1px solid var(--hc-border);
    border-radius: var(--hc-radius);
    box-shadow: 0 2px 14px rgba(0, 0, 0, 0.25);
    padding: 12px;
    color: var(--hc-txt);
    overflow: hidden;
    font-variant-numeric: tabular-nums;
    flex: 1 1 auto;
    min-height: 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 9px;
    cursor: pointer;
  }
  .header { display: flex; align-items: center; gap: 10px; min-width: 0; flex: none; }
  .title-icon {
    width: 34px; height: 34px; border-radius: 11px; flex-shrink: 0;
    background: color-mix(in srgb, var(--st) 16%, transparent);
    display: flex; align-items: center; justify-content: center;
  }
  .title-icon ha-icon { --mdc-icon-size: 20px; color: var(--st); }
  .title-col { display: flex; flex-direction: column; min-width: 0; flex: 1 1 auto; }
  .title-text { font-size: 15px; font-weight: 600; color: var(--hc-title); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .title-sub { font-size: 11.5px; color: var(--hc-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .title-sub.stale { color: var(--hc-warn); }
  .tiles { flex: none; }

  /* Extra blocks: in a sized grid cell they fill the remaining height and the card
     hides what does not fit; in masonry they take their natural height. */
  .fill { display: grid; grid-template-columns: minmax(0, 1fr); gap: 7px; align-content: start; min-height: 0; }
  :host([sized]) .fill { flex: 1 1 0; overflow: hidden; }
  .fill > [hidden], .probs > [hidden] { display: none !important; }

  .footer { flex: none; display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 11px; color: var(--hc-sub); margin-top: auto; }
  .footer .more { display: inline-flex; align-items: center; gap: 2px; white-space: nowrap; }
  .footer ha-icon { --mdc-icon-size: 14px; }

  @container homelab-card (min-width: 480px) {
    .tiles { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
  @container homelab-card (min-width: 820px) {
    .fill { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .fill > .blk.problems { grid-column: 1 / -1; }
    .probs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .tile-val { font-size: 21px; }
  }
  @container homelab-card (min-width: 1100px) {
    .fill { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .probs { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
`,Ht=n`
  .blk.problems { border: none; padding: 0; }
`;function jt(t,e){return B`<div class="tile ${t.status}">
    <div class="tile-lbl"><ha-icon icon=${t.icon}></ha-icon>${t.label}</div>
    <div class="tile-val ${t.valueClass??""}">${t.value}${t.unit?B`<span class="u">${t.unit}</span>`:V}</div>
    <div class="tile-sub">${t.sub}</div>
    ${void 0!==t.bar?B`<div class="bar"><i style="width:${Math.min(100,Math.max(0,t.bar))}%" class=${t.bar>=90?"hot":t.bar>=80?"warm":""}></i></div>`:V}
    ${e&&e.length>1?function(t,e){const i=Math.min(...t),s=Math.max(...t)-i||1,r=t.map((e,r)=>`${(r/(t.length-1)*100).toFixed(2)},${(17-(e-i)/s*15).toFixed(2)}`).join(" ");return B`<svg class="spark ${e}" viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true">
    ${q`<polyline points=${r} vector-effect="non-scaling-stroke"></polyline>`}
  </svg>`}(e,t.status):V}
  </div>`}function Lt(t,e=!1){return B`<div class="prob ${t.status} ${e?"compact":""}">
    <ha-icon icon=${"crit"===t.status?"mdi:alert-octagon":"mdi:alert"}></ha-icon>
    <span class="prob-title">${t.title}<span class="src">${"live"===t.source?"live":"08:00"}</span></span>
    <span class="prob-val">${t.value}</span>
    ${!e&&t.detail?B`<span class="prob-detail">${t.detail}</span>`:V}
    ${!e&&t.effects?.length?B`<span class="prob-effects">${t.effects.map(t=>B`<span class="eff">↳ ${t}</span>`)}</span>`:V}
  </div>`}function Dt(t,e,i="ok",s=""){return B`<div class="chip ${i}" title=${s||`${t}${e?": "+e:""}`}>
    <span class="dot"></span><span class="chip-name">${t}</span>${e?B`<span class="chip-val">${e}</span>`:V}
  </div>`}function Wt(t,e=!1){const i=t.on?[void 0!==t.cpu?`${t.cpu.toFixed(0)}%`:"",e&&void 0!==t.mem?`RAM ${t.mem.toFixed(0)}%`:""].filter(Boolean).join(" · "):"oprit";return Dt(t.name,i,t.on?"ok":"warn",`${t.name}: ${t.on?"pornit":"oprit"}${void 0!==t.cpu?` · CPU ${t.cpu.toFixed(1)}%`:""}${void 0!==t.mem?` · RAM ${t.mem.toFixed(0)}%`:""}`)}function It(t,e=!1){const i=void 0!==t.clients?e?`${t.clients.toFixed(0)} clienți`:t.clients.toFixed(0):"";return Dt(t.name,"ok"===t.status?i:Ot(t.state??"offline"),t.status,`${t.name}: ${"ok"===t.status?`${t.clients??"?"} clienți`:Ot(t.state??"offline")}`)}function Ft(t){return Dt($t(t),function(t){return"smart_all"===t.id?t.value:(t.id.startsWith("smart_")||["frigate","z2m","ha","systemd"].includes(t.id))&&"ok"===t.status?"":t.value}(t),t.status,`${t.title}: ${t.value}${t.detail?" — "+t.detail:""}`)}function Bt(t,e,i,s,r=""){return B`<div class="blk-head">
    <ha-icon icon=${t}></ha-icon><span>${e}</span>${i?B`<span class="tag">${i}</span>`:V}
    ${s?B`<span class="blk-right ${r}">${s}</span>`:V}
  </div>`}const qt=["D","L","Ma","Mi","J","V","S"];function Gt(t,e=!1){const i=t.slice(-7);return B`<div class="hist ${e?"detailed":""}">
    ${i.map(t=>{const i=new Date(`${t.date}T12:00:00`),s=isNaN(i.getTime())?t.date:qt[i.getDay()],r=(t.n_crit??0)+(t.n_warn??0);return B`<div class="hist-day ${t.overall}" title=${`${t.date}: ${r?(t.titles??[]).join(", "):"ok"}`}>
        <i></i><span>${s}</span>
        ${e?B`<span class="hist-txt">${r?(t.titles??[]).slice(0,3).join(", ")||`${r} probleme`:"ok"}</span>`:V}
      </div>`})}
  </div>`}function Vt(t){let e=0;for(let i=t.length-1;i>=0&&"ok"===t[i].overall;i--)e++;return t.length?e===t.length?`fără probleme de ${e} ${1===e?"zi":"zile"}`:e?`ok de ${e} ${1===e?"zi":"zile"}`:"probleme azi":""}let Kt=class extends ct{constructor(){super(...arguments),this.light=!1,this.tab="live",this.onKey=t=>{"Escape"===t.key&&this.close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this.onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this.onKey)}close(){this.dispatchEvent(new CustomEvent("closed"))}render(){const t=this.model;if(!t)return V;const e=[];t.nCrit&&e.push(`${t.nCrit} ${1===t.nCrit?"eroare":"erori"}`),t.nWarn&&e.push(`${t.nWarn} ${1===t.nWarn?"atenționare":"atenționări"}`);const i=[["live","Live",0],["problems","Probleme și raport",t.problems.length],["history","Istoric",0]];return B`
      <div class="backdrop" @click=${this.close}></div>
      <div class="dlg sev-${t.sev}" role="dialog" aria-modal="true" aria-label=${t.title}>
        <div class="head">
          <ha-icon icon="mdi:server-network" style="color:var(--st)"></ha-icon>
          <div class="grow">
            <span class="t">${t.title}</span>
            <span class="sub">${t.report?`verificare zilnică ${t.reportWhen.text}`:"fără raport zilnic"}</span>
          </div>
          <span class="badge"><ha-icon icon=${t.nCrit?"mdi:alert-octagon":t.nWarn?"mdi:alert":"mdi:check-circle"}></ha-icon>${e.join(" · ")||"Totul ok"}</span>
          <button class="icon-btn" aria-label="Închide" @click=${this.close}><ha-icon icon="mdi:close"></ha-icon></button>
        </div>
        <div class="tabs" role="tablist">
          ${i.map(([t,e,i])=>B`<button role="tab" aria-selected=${String(this.tab===t)} class=${this.tab===t?"on":""} @click=${()=>this.tab=t}>
              ${e}${i?B`<span class="n">${i}</span>`:V}
            </button>`)}
        </div>
        <div class="body">${"live"===this.tab?this.live(t):"problems"===this.tab?this.problems(t):this.history(t)}</div>
      </div>
    `}live(t){const e=t.problems.filter(t=>"live"===t.source),i=t.guests.filter(t=>t.on).length;return B`
      <div class="tiles">${t.tiles.map(t=>jt(t))}</div>
      ${e.length?B`<div class="probs">${e.map(t=>Lt(t))}</div>`:V}
      <div class="cols">
        <div class="span">
          ${Bt("mdi:server","Guest-uri Proxmox","live",t.guests.length?`${i}/${t.guests.length} pornite`:"",i===t.guests.length?"ok":"warn")}
          ${t.guests.length?B`<div class="chips wide">${t.guests.map(t=>Wt(t,!0))}</div>`:B`<div class="empty">Nu găsesc guest-uri din integrarea Proxmox VE.</div>`}
        </div>
        <div class="span">
          ${Bt("mdi:access-point-network","Rețea UniFi","live",t.unifi.length?`${t.unifi.length} dispozitive și rețele`:"")}
          ${t.unifi.length?B`<div class="chips wide">${t.unifi.map(t=>It(t,!0))}</div>`:B`<div class="empty">Nu găsesc senzori de clienți din integrarea UniFi.</div>`}
        </div>
      </div>
    `}problems(t){const e=t.report;return B`
      ${t.problems.length?B`<div class="probs">${t.problems.map(t=>Lt(t))}</div>`:B`<div class="empty">Nicio problemă acum și nici în raportul de azi.</div>`}
      ${e?B`<div class="cols">
            ${xt.map(t=>{const i=function(t,e){return function(t){const e=t.filter(t=>t.id.startsWith("smart_"));return e.length<2||e.some(t=>"ok"!==t.status)?t:[...t.filter(t=>!t.id.startsWith("smart_")),{id:"smart_all",title:"SMART",status:"ok",value:`${e.length} discuri`,detail:e.map(t=>t.id.replace("smart_","")).join(", ")}]}(e.filter(e=>t.match(e))).sort((t,e)=>yt[e.status]-yt[t.status])}(t,e.checks);if(!i.length)return V;const s=i.filter(t=>"ok"!==t.status).length;return B`<div>
                ${Bt(t.icon,t.title,"08:00",s?`${s} ${1===s?"problemă":"probleme"}`:`${i.length}/${i.length} ok`,wt(i))}
                <div class="chips">${i.map(t=>Ft(t))}</div>
              </div>`})}
          </div>`:V}
    `}history(t){const e=t.report?.history??[];return e.length?B`
      ${Bt("mdi:calendar-check-outline","Ultimele rapoarte zilnice","08:00",Vt(e))}
      ${Gt(e)}
      ${Gt([...e].reverse(),!0)}
      <div class="muted">Rapoartele complete sunt pe Proxmox în /var/log/homelab-check (30 de zile).</div>
    `:B`<div class="empty">Istoricul apare după primele rapoarte zilnice.</div>`}};Kt.styles=[Tt,Rt,n`
      :host {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: var(--paper-font-body1_-_font-family, var(--ha-font-family-body, Roboto, sans-serif));
        font-variant-numeric: tabular-nums;
        color: var(--hc-txt);
      }
      .backdrop { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.55); animation: fade 0.15s ease-out; }
      .dlg {
        position: relative;
        width: min(920px, 94vw);
        max-height: 88vh;
        display: flex;
        flex-direction: column;
        background: var(--ha-card-background, var(--card-background-color, #16202c));
        border: 1px solid var(--hc-border);
        border-radius: var(--hc-radius);
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
        overflow: hidden;
        container-type: inline-size;
        container-name: hs-dialog;
        animation: pop 0.16s ease-out;
      }
      @media (max-width: 640px) {
        :host { align-items: flex-end; }
        .dlg { width: 100vw; max-height: 92vh; border-radius: var(--hc-radius) var(--hc-radius) 0 0; animation: up 0.2s ease-out; }
      }
      @keyframes fade { from { opacity: 0; } }
      @keyframes pop { from { opacity: 0; transform: scale(0.97); } }
      @keyframes up { from { transform: translateY(40px); opacity: 0; } }
      .head { display: flex; align-items: center; gap: 10px; padding: 12px 14px 8px; }
      .head .t { font-size: 16px; font-weight: 600; color: var(--hc-title); }
      .head .sub { font-size: 11.5px; color: var(--hc-sub); }
      .head .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; }
      .icon-btn { background: none; border: none; color: var(--hc-sub); cursor: pointer; padding: 6px; border-radius: 10px; display: flex; }
      .icon-btn:hover { background: var(--hc-surface-hi); color: var(--hc-txt); }
      .badge { cursor: default; }
      .tabs { display: flex; gap: 6px; padding: 0 14px 10px; border-bottom: 1px solid var(--hc-line); overflow-x: auto; }
      .tabs button {
        font: inherit; font-size: 12.5px; font-weight: 600; color: var(--hc-sub);
        background: var(--hc-surface); border: 1px solid transparent; border-radius: 999px;
        padding: 5px 12px; cursor: pointer; white-space: nowrap;
      }
      .tabs button.on { color: var(--hc-accent); border-color: color-mix(in srgb, var(--hc-accent) 45%, transparent); background: color-mix(in srgb, var(--hc-accent) 12%, transparent); }
      .tabs .n { margin-left: 5px; color: var(--hc-crit); }
      .body { padding: 12px 14px 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
      .cols { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
      @container hs-dialog (min-width: 480px) { .tiles { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
      @container hs-dialog (min-width: 700px) {
        .cols { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .probs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .span { grid-column: 1 / -1; }
      }
      .chips.wide { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
      .empty { color: var(--hc-sub); font-size: 13px; padding: 6px 2px; }
    `],t([mt({attribute:!1})],Kt.prototype,"hass",void 0),t([mt({attribute:!1})],Kt.prototype,"model",void 0),t([mt({reflect:!0,type:Boolean})],Kt.prototype,"light",void 0),t([gt()],Kt.prototype,"tab",void 0),Kt=t([dt("homelab-stats-dialog")],Kt),console.info("%c HOMELAB-STATS-CARD %c v1.0.2 ","color:#16243a;background:#4ecdc4;font-weight:700;border-radius:4px 0 0 4px;padding:2px 6px;","color:#4ecdc4;background:#16243a;font-weight:700;border-radius:0 4px 4px 0;padding:2px 6px;"),window.customCards=window.customCards||[],window.customCards.push({type:"homelab-stats-card",name:"Homelab Stats Card",description:"Compact homelab card: internet, Proxmox, UniFi gateways live, daily health-check report, details popup.",preview:!0,documentationURL:"https://github.com/phateks/homelab-stats"});const Jt=6e5;let Yt=class extends ct{constructor(){super(...arguments),this.sparks={},this.raf=0,this.sparkFetchedAt=0}static async getConfigElement(){return await Promise.resolve().then(function(){return oe}),document.createElement("homelab-stats-card-editor")}static getStubConfig(){return{type:"custom:homelab-stats-card",entity:ft.entity}}setConfig(t){if(!t)throw new Error("Invalid configuration");this.config={...t}}getCardSize(){return 4}getGridOptions(){return{columns:12,rows:6,min_columns:6,min_rows:3}}connectedCallback(){super.connectedCallback(),this.ro=new ResizeObserver(()=>this.scheduleLayout()),this.ro.observe(this),this.sparkTimer=window.setInterval(()=>this.fetchSparks(!0),Jt)}disconnectedCallback(){super.disconnectedCallback(),this.ro?.disconnect(),this.sparkTimer&&clearInterval(this.sparkTimer),cancelAnimationFrame(this.raf)}shouldUpdate(t){if(t.has("config")||t.has("sparks"))return!0;const e=t.get("hass");if(!e||!this.config)return!0;if(e.themes!==this.hass.themes)return!0;return new St(this.hass,this.config).watched().some(t=>e.states[t]!==this.hass.states[t])}willUpdate(){this.hass&&this.config&&(this.model=new St(this.hass,this.config).build())}updated(){const t=this.config?.theme??"auto",e="auto"===t?!1!==this.hass?.themes?.darkMode:"dark"===t;this.toggleAttribute("light",!e),this.dialog&&this.model&&(this.dialog.hass=this.hass,this.dialog.model=this.model,this.dialog.light=!e),this.fetchSparks(!1),this.scheduleLayout()}sparkIds(){return!1!==this.config.sparklines&&this.model?this.model.tiles.map(t=>t.spark).filter(t=>!!t&&!!this.hass.states[t]):[]}async fetchSparks(t){const e=this.sparkIds();if(e.length&&this.hass?.callWS&&(t||!(Date.now()-this.sparkFetchedAt<Jt))){this.sparkFetchedAt=Date.now();try{const t=new Date(Date.now()-864e5).toISOString(),i=await this.hass.callWS({type:"history/history_during_period",start_time:t,entity_ids:e,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),s={};for(const t of e){const e=(i[t]??[]).map(t=>parseFloat(t.s)).filter(t=>!isNaN(t));s[t]=Xt(e,48)}this.sparks=s}catch(t){console.debug("homelab-stats-card: history fetch failed",t)}}}scheduleLayout(){cancelAnimationFrame(this.raf),this.raf=requestAnimationFrame(()=>this.layoutPass())}layoutPass(){const t=this.renderRoot,e=t.querySelector("ha-card"),i=t.querySelector(".fill");if(!e||!i)return;const s=[...i.children],r=i.querySelector(".blk.problems"),o=[...i.querySelectorAll(".probs > .prob")],n=i.querySelector(".probs > .prob-more"),a=this.applyGridHeight();s.forEach(t=>t.hidden=!1);const l=s.filter(t=>t.classList.contains("grow"));l.forEach(t=>this.setGrow(t,6)),o.forEach(t=>t.hidden=!1),r?.classList.remove("compact-probs");for(const t of["nospark","nosub","mini"])this.removeAttribute(t);this.setMoreRow(n,[]),i.style.display="none",e.style.flex="none";const c=e.getBoundingClientRect().height,h=this.getBoundingClientRect().height;e.style.flex="",i.style.display="";const d=a||Math.abs(h-c)>2;if(this.toggleAttribute("sized",d),d){const t=()=>e.scrollHeight>e.clientHeight+1||i.scrollHeight>i.clientHeight+1,a=[];for(const t of[...s].reverse())t!==r&&a.push(()=>t.hidden=!0);a.push(()=>this.setAttribute("nospark","")),r&&a.push(()=>r.classList.add("compact-probs"));for(let t=o.length-1;t>=1;t--)a.push(()=>{o[t].hidden=!0,this.setMoreRow(n,o.slice(t))});a.push(()=>this.setAttribute("nosub","")),a.push(()=>this.setAttribute("mini","")),r&&a.push(()=>r.hidden=!0);for(const e of a){if(!t())break;e()}for(const e of l){if(e.hidden||t())continue;const i=e.querySelectorAll(".chips > div:not(.grow-more)").length;let s=6;for(;s<i;){if(this.setGrow(e,s+1),t()){this.setGrow(e,s);break}s++}}}else{const t=Math.max(0,this.config.blocks??ft.blocks);let e=0;for(const i of s)i!==r&&(i.hidden=e>=(r?Math.max(0,t-1):t),i.hidden||e++);o.forEach((t,e)=>t.hidden=e>=6),this.setMoreRow(n,o.slice(6))}const p=s.filter(t=>t.hidden&&t!==r).length,u=r?.hidden?o.length:o.filter(t=>t.hidden).length,m=t.querySelector(".more-n");m&&(m.textContent=p+u?`+${p+u} în detalii`:"detalii")}applyGridHeight(){const t=Zt(this.config.width);this.style.width=t??"",this.style.maxWidth=t?"100%":"",this.style.marginInline=t?"auto":"";const e=Zt(this.config.height);if(e)return this.style.height!==e&&(this.style.height=e),!0;const i=getComputedStyle(this),s=parseFloat(i.getPropertyValue("--row-height")),r=this.config,o=r.grid_options?.rows??r.layout_options?.grid_rows;if(!(s>0||"number"==typeof o)||"auto"===o)return this.style.height="",!1;const n=Number(o??6)||6,a=s>0?s:56,l=parseFloat(i.getPropertyValue("--row-gap")),c=l>=0?l:8,h=Math.round(n*a+(n-1)*c);return this.style.height!==`${h}px`&&(this.style.height=`${h}px`),!0}setGrow(t,e){const i=[...t.querySelectorAll(".chips > div:not(.grow-more)")],s=i.length-e<=1?i.length:Math.max(0,e-1);i.forEach((t,e)=>t.hidden=e>=s);const r=t.querySelector(".grow-more");if(r){r.hidden=s>=i.length;const t=r.querySelector(".mn");t&&(t.textContent="+"+(i.length-s))}}setMoreRow(t,e){if(!t)return;t.hidden=0===e.length;const i=e.filter(t=>t.classList.contains("crit")).length,s=t.querySelector(".pm-txt");s&&(s.innerHTML=`+${e.length} ${1===e.length?"problemă":"probleme"}${i?` <b>(${i} ${1===i?"critică":"critice"})</b>`:""}`)}openDialog(t,e){if(e?.stopPropagation(),this.model){if(!this.dialog){const t=document.createElement("homelab-stats-dialog");t.addEventListener("closed",()=>{t.remove(),this.dialog=void 0}),this.dialog=t,document.body.appendChild(t)}this.dialog.hass=this.hass,this.dialog.model=this.model,this.dialog.tab=t,this.dialog.light=this.hasAttribute("light")}}render(){const t=this.model;if(!this.config||!this.hass||!t)return V;const e=t.report;return B`
      <ha-card class="sev-${t.sev}" @click=${()=>this.openDialog("live")}>
        <div class="header">
          <div class="title-icon"><ha-icon icon="mdi:server-network"></ha-icon></div>
          <div class="title-col">
            <span class="title-text">${t.title}</span>
            <span class="title-sub ${!e||t.reportWhen.stale?"stale":""}"
              >${e?`verificare zilnică ${t.reportWhen.text}`:"fără raport zilnic"}</span
            >
          </div>
          ${this.renderBadge(t)}
        </div>
        <div class="tiles">${t.tiles.map(t=>jt(t,t.spark?this.sparks[t.spark]:void 0))}</div>
        <div class="fill">${this.renderBlocks(t)}</div>
        <div class="footer">
          <span>${t.guests.length?`${t.guests.filter(t=>t.on).length}/${t.guests.length} guest-uri pornite`:""}</span>
          <span class="more"><span class="more-n">detalii</span><ha-icon icon="mdi:chevron-right"></ha-icon></span>
        </div>
      </ha-card>
    `}renderBadge(t){const e=[];t.nCrit&&e.push(`${t.nCrit} ${1===t.nCrit?"eroare":"erori"}`),t.nWarn&&e.push(`${t.nWarn} ${1===t.nWarn?"atenționare":"atenționări"}`),e.length||e.push("Totul ok");const i=t.nCrit?"mdi:alert-octagon":t.nWarn?"mdi:alert":"mdi:check-circle";return B`<button class="badge" @click=${e=>this.openDialog(t.problems.length?"problems":"live",e)}>
      <ha-icon icon=${i}></ha-icon>${e.join(" · ")}
    </button>`}renderBlocks(t){const e=[],i=t.report;if(t.problems.length&&e.push(this.problemsBlock(t.problems)),t.guests.length){t.guests.slice(0,5);const i=t.guests.filter(t=>t.on).length;e.push(B`<div class="blk grow" data-k="guests">
        ${Bt("mdi:server","Guest-uri Proxmox","live",`${i}/${t.guests.length} pornite`,i===t.guests.length?"ok":"warn")}
        <div class="chips">${t.guests.map((t,e)=>B`<div class=${e<6?"":"xtra"}>${Wt(t)}</div>`)}${this.moreChip()}</div>
      </div>`)}const s=t.unifi.filter(t=>{return t.id!==this.config.gateway?.clients&&t.id!==this.config.remote?.clients&&!((e=t.id)===ft.gateway.clients||e===ft.remote.clients);var e});if(s.length&&e.push(B`<div class="blk grow" data-k="unifi">
        ${Bt("mdi:access-point-network","Rețea UniFi","live","clienți")}
        <div class="chips">${s.map((t,e)=>B`<div class=${e<6?"":"xtra"}>${It(t)}</div>`)}${this.moreChip()}</div>
      </div>`),i){e.push(B`<div class="blk" data-k="report">
        ${Bt("mdi:clipboard-check-outline","Verificare zilnică","08:00",t.reportWhen.text)}
        <div class="chips">${r=i.checks,xt.map(t=>{const e=r.filter(e=>t.match(e));if(!e.length)return B``;const i=e.filter(t=>"ok"!==t.status).length;return Dt(t.title,i?`${i}`:`${e.length}/${e.length}`,wt(e),`${t.title}: ${i?`${i} ${1===i?"problemă":"probleme"}`:"totul ok"}`)})}${this.backupChip(i.checks)}</div>
      </div>`),i.checks.some(t=>t.id.startsWith("store_"))&&e.push(B`<div class="blk" data-k="storage">${Bt("mdi:harddisk","Stocare","08:00")}${function(t,e=3){const i=t.filter(t=>t.id.startsWith("store_")||"rootfs"===t.id).map(t=>({c:t,p:parseFloat(t.value)})).filter(t=>!isNaN(t.p)).sort((t,e)=>e.p-t.p).slice(0,e);return B`<div class="bars">
    ${i.map(({c:t,p:e})=>B`<div class="bar-row ${t.status}" title=${t.detail??""}>
        <span class="bar-name">${$t(t)}</span>
        <span class="bar"><i style="width:${Math.min(100,e)}%" class=${"crit"===t.status?"hot":"warn"===t.status?"warm":""}></i></span>
        <span class="bar-val">${e.toFixed(0)}%</span>
      </div>`)}
  </div>`}(i.checks)}</div>`),i.history.length&&e.push(B`<div class="blk" data-k="history">
          ${Bt("mdi:calendar-check-outline","Ultimele rapoarte","",Vt(i.history))}${Gt(i.history)}
        </div>`);const s=i.checks.filter(t=>t.id.startsWith("cam_")||t.id.startsWith("det_"));if(s.length){const t=xt[0];e.push(B`<div class="blk" data-k="cams">
          ${Bt("mdi:cctv","Camere Frigate","08:00")}
          <div class="chips">${s.filter(e=>t.match(e)).map(t=>Ft(t))}</div>
        </div>`)}}var r;return e}moreChip(){return B`<div class="chip more grow-more"><span class="dot"></span><span class="chip-name mn"></span></div>`}backupChip(t){const e=t.find(t=>"vzdump"===t.id);return e?Dt("Backup",e.value,e.status):V}problemsBlock(t){return B`<div class="blk problems" data-k="problems" @click=${t=>this.openDialog("problems",t)}>
      <div class="probs">
        ${t.map(t=>Lt(t))}
        <div class="prob-more" hidden><span class="pm-txt"></span><span>vezi toate ›</span></div>
      </div>
    </div>`}};function Zt(t){if(null!=t&&""!==t)return"number"==typeof t||/^\d+(\.\d+)?$/.test(String(t).trim())?`${Number(t)}px`:String(t).trim()}function Xt(t,e){if(t.length<=e)return t;const i=[],s=t.length/e;for(let r=0;r<e;r++){const e=t.slice(Math.floor(r*s),Math.floor((r+1)*s));i.push(e.reduce((t,e)=>t+e,0)/e.length)}return i}var Qt,te;Yt.styles=[Tt,Rt,Nt,Ht,n`
      .problems.compact-probs .prob-detail,
      .problems.compact-probs .prob-effects { display: none; }
      .problems.compact-probs .prob { padding: 5px 9px; }
      .problems.compact-probs .prob > ha-icon { grid-row: auto; margin: 0; --mdc-icon-size: 15px; }
      :host([nospark]) .spark { display: none; }
      :host([nosub]) .tile-sub { display: none; }
      :host([mini]) .title-sub, :host([mini]) .footer { display: none; }
      :host([mini]) ha-card { padding: 9px 10px; gap: 7px; }
      :host([mini]) .title-icon { width: 28px; height: 28px; border-radius: 9px; }
      :host([mini]) .tile { padding: 6px 9px; }
      :host([mini]) .tile-val { font-size: 16px; }
      :host([mini]) .tile .bar { margin-top: 4px; }
    `],t([mt({attribute:!1})],Yt.prototype,"hass",void 0),t([gt()],Yt.prototype,"config",void 0),t([gt()],Yt.prototype,"sparks",void 0),Yt=t([dt("homelab-stats-card")],Yt),function(t){t.language="language",t.system="system",t.comma_decimal="comma_decimal",t.decimal_comma="decimal_comma",t.space_comma="space_comma",t.none="none"}(Qt||(Qt={})),function(t){t.language="language",t.system="system",t.am_pm="12",t.twenty_four="24"}(te||(te={}));const ee=(t,e="sensor")=>({name:t,selector:{entity:{domain:e}}}),ie=[{name:"entity",required:!0,selector:{entity:{domain:"sensor"}}},{type:"grid",name:"",schema:[{name:"title",selector:{text:{}}},{name:"stale_hours",selector:{number:{min:1,max:168,mode:"box",unit_of_measurement:"h"}}},{name:"blocks",selector:{number:{min:0,max:8,mode:"box"}}},{name:"height",selector:{number:{min:120,max:2e3,step:10,mode:"box",unit_of_measurement:"px"}}},{name:"width",selector:{number:{min:200,max:3e3,step:10,mode:"box",unit_of_measurement:"px"}}},{name:"sparklines",selector:{boolean:{}}},{name:"theme",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Automat (tema HA)"},{value:"dark",label:"Întunecat"},{value:"light",label:"Luminos"}]}}}]},{name:"ignore",selector:{entity:{multiple:!0}}},{type:"expandable",name:"internet",title:"Internet",schema:[ee("latency"),ee("status")]},{type:"expandable",name:"proxmox",title:"Proxmox",schema:[ee("cpu"),ee("memory"),ee("status","binary_sensor")]},{type:"expandable",name:"gateway",title:"Gateway principal (UniFi)",schema:[{name:"name",selector:{text:{}}},ee("temp"),ee("cpu"),ee("clients"),ee("status")]},{type:"expandable",name:"remote",title:"Site la distanță (UniFi)",schema:[{name:"name",selector:{text:{}}},ee("temp"),ee("cpu"),ee("clients"),ee("status")]}],se={entity:"Senzor raport zilnic (homelab-check)",title:"Titlu",stale_hours:"Raport vechi după",theme:"Temă",latency:"Latență WAN",status:"Stare",cpu:"CPU",memory:"RAM (%)",temp:"Temperatură",clients:"Clienți",name:"Nume afișat",blocks:"Blocuri în plus (masonry)",height:"Înălțime fixă (opțional)",ignore:"Ignoră (guest-uri / dispozitive UniFi)",width:"Lățime fixă (opțional)",sparklines:"Grafice 24h în dale"};let re=class extends ct{setConfig(t){this.config=t}render(){if(!this.hass||!this.config)return V;const t=this.config,e={title:ft.title,blocks:ft.blocks,sparklines:ft.sparklines,stale_hours:ft.stale_hours,theme:"auto",...t,internet:{...ft.internet,...t.internet},proxmox:{...ft.proxmox,...t.proxmox},gateway:{...ft.gateway,...t.gateway},remote:{...ft.remote,...t.remote}};return B`<ha-form
      .hass=${this.hass}
      .data=${e}
      .schema=${ie}
      .computeLabel=${t=>se[t.name]??t.name}
      @value-changed=${this.changed}
    ></ha-form>`}changed(t){const e={...t.detail.value};e.title===ft.title&&delete e.title,e.stale_hours===ft.stale_hours&&delete e.stale_hours,"auto"===e.theme&&delete e.theme,e.blocks===ft.blocks&&delete e.blocks,void 0!==e.height&&null!==e.height&&""!==e.height||delete e.height,void 0!==e.width&&null!==e.width&&""!==e.width||delete e.width,Array.isArray(e.ignore)&&!e.ignore.length&&delete e.ignore,e.sparklines===ft.sparklines&&delete e.sparklines;for(const t of["internet","proxmox","gateway","remote"]){const i=ft[t],s=e[t]??{},r={};for(const[t,e]of Object.entries(s))e&&e!==i[t]&&(r[t]=e);Object.keys(r).length?e[t]=r:delete e[t]}!function(t,e,i,s){s=s||{},i=null==i?{}:i;var r=new Event(e,{bubbles:void 0===s.bubbles||s.bubbles,cancelable:Boolean(s.cancelable),composed:void 0===s.composed||s.composed});r.detail=i,t.dispatchEvent(r)}(this,"config-changed",{config:e})}};t([mt({attribute:!1})],re.prototype,"hass",void 0),t([gt()],re.prototype,"config",void 0),re=t([dt("homelab-stats-card-editor")],re);var oe=Object.freeze({__proto__:null,get HomelabStatsCardEditor(){return re}});export{Yt as HomelabStatsCard};
