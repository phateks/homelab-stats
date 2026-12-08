function t(t,e,i,s){var a,n=arguments.length,r=n<3?e:null===s?s=Object.getOwnPropertyDescriptor(e,i):s;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)r=Reflect.decorate(t,e,i,s);else for(var o=t.length-1;o>=0;o--)(a=t[o])&&(r=(n<3?a(r):n>3?a(e,i,r):a(e,i))||r);return n>3&&r&&Object.defineProperty(e,i,r),r}"function"==typeof SuppressedError&&SuppressedError;const e=globalThis,i=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),a=new WeakMap;let n=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(i&&void 0===t){const i=void 0!==e&&1===e.length;i&&(t=a.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&a.set(e,t))}return t}toString(){return this.cssText}};const r=(t,...e)=>{const i=1===t.length?t[0]:e.reduce((e,i,s)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+t[s+1],t[0]);return new n(i,t,s)},o=i?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const i of t.cssRules)e+=i.cssText;return(t=>new n("string"==typeof t?t:t+"",void 0,s))(e)})(t):t,{is:l,defineProperty:c,getOwnPropertyDescriptor:d,getOwnPropertyNames:p,getOwnPropertySymbols:h,getPrototypeOf:u}=Object,m=globalThis,g=m.trustedTypes,f=g?g.emptyScript:"",v=m.reactiveElementPolyfillSupport,b=(t,e)=>t,$={toAttribute(t,e){switch(e){case Boolean:t=t?f:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let i=t;switch(e){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t)}catch(t){i=null}}return i}},x=(t,e)=>!l(t,e),w={attribute:!0,type:String,converter:$,reflect:!1,useDefault:!1,hasChanged:x};Symbol.metadata??=Symbol("metadata"),m.litPropertyMetadata??=new WeakMap;let y=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=w){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const i=Symbol(),s=this.getPropertyDescriptor(t,i,e);void 0!==s&&c(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){const{get:s,set:a}=d(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:s,set(e){const n=s?.call(this);a?.call(this,e),this.requestUpdate(t,n,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??w}static _$Ei(){if(this.hasOwnProperty(b("elementProperties")))return;const t=u(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(b("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(b("properties"))){const t=this.properties,e=[...p(t),...h(t)];for(const i of e)this.createProperty(i,t[i])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const i=this._$Eu(t,e);void 0!==i&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const i=new Set(t.flat(1/0).reverse());for(const t of i)e.unshift(o(t))}else void 0!==t&&e.push(o(t));return e}static _$Eu(t,e){const i=e.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,s)=>{if(i)t.adoptedStyleSheets=s.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const i of s){const s=document.createElement("style"),a=e.litNonce;void 0!==a&&s.setAttribute("nonce",a),s.textContent=i.cssText,t.appendChild(s)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){const i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(void 0!==s&&!0===i.reflect){const a=(void 0!==i.converter?.toAttribute?i.converter:$).toAttribute(e,i.type);this._$Em=t,null==a?this.removeAttribute(s):this.setAttribute(s,a),this._$Em=null}}_$AK(t,e){const i=this.constructor,s=i._$Eh.get(t);if(void 0!==s&&this._$Em!==s){const t=i.getPropertyOptions(s),a="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:$;this._$Em=s;const n=a.fromAttribute(e,t.type);this[s]=n??this._$Ej?.get(s)??n,this._$Em=null}}requestUpdate(t,e,i,s=!1,a){if(void 0!==t){const n=this.constructor;if(!1===s&&(a=this[t]),i??=n.getPropertyOptions(t),!((i.hasChanged??x)(a,e)||i.useDefault&&i.reflect&&a===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,i))))return;this.C(t,e,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:a},n){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),!0!==a||void 0!==n)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),!0===s&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,i]of t){const{wrapped:t}=i,s=this[e];!0!==t||this._$AL.has(e)||void 0===s||this.C(e,void 0,i,s)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};y.elementStyles=[],y.shadowRootOptions={mode:"open"},y[b("elementProperties")]=new Map,y[b("finalized")]=new Map,v?.({ReactiveElement:y}),(m.reactiveElementVersions??=[]).push("2.1.2");const _=globalThis,k=t=>t,A=_.trustedTypes,S=A?A.createPolicy("lit-html",{createHTML:t=>t}):void 0,z="$lit$",C=`lit$${Math.random().toFixed(9).slice(2)}$`,P="?"+C,E=`<${P}>`,M=document,N=()=>M.createComment(""),O=t=>null===t||"object"!=typeof t&&"function"!=typeof t,D=Array.isArray,R="[ \t\n\f\r]",U=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,j=/-->/g,T=/>/g,q=RegExp(`>|${R}(?:([^\\s"'>=/]+)(${R}*=${R}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),L=/'/g,F=/"/g,W=/^(?:script|style|textarea|title)$/i,B=t=>(e,...i)=>({_$litType$:t,strings:e,values:i}),H=B(1),I=B(2),G=Symbol.for("lit-noChange"),V=Symbol.for("lit-nothing"),K=new WeakMap,J=M.createTreeWalker(M,129);function X(t,e){if(!D(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==S?S.createHTML(e):e}const Y=(t,e)=>{const i=t.length-1,s=[];let a,n=2===e?"<svg>":3===e?"<math>":"",r=U;for(let e=0;e<i;e++){const i=t[e];let o,l,c=-1,d=0;for(;d<i.length&&(r.lastIndex=d,l=r.exec(i),null!==l);)d=r.lastIndex,r===U?"!--"===l[1]?r=j:void 0!==l[1]?r=T:void 0!==l[2]?(W.test(l[2])&&(a=RegExp("</"+l[2],"g")),r=q):void 0!==l[3]&&(r=q):r===q?">"===l[0]?(r=a??U,c=-1):void 0===l[1]?c=-2:(c=r.lastIndex-l[2].length,o=l[1],r=void 0===l[3]?q:'"'===l[3]?F:L):r===F||r===L?r=q:r===j||r===T?r=U:(r=q,a=void 0);const p=r===q&&t[e+1].startsWith("/>")?" ":"";n+=r===U?i+E:c>=0?(s.push(o),i.slice(0,c)+z+i.slice(c)+C+p):i+C+(-2===c?e:p)}return[X(t,n+(t[i]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),s]};class Z{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let a=0,n=0;const r=t.length-1,o=this.parts,[l,c]=Y(t,e);if(this.el=Z.createElement(l,i),J.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(s=J.nextNode())&&o.length<r;){if(1===s.nodeType){if(s.hasAttributes())for(const t of s.getAttributeNames())if(t.endsWith(z)){const e=c[n++],i=s.getAttribute(t).split(C),r=/([.?@])?(.*)/.exec(e);o.push({type:1,index:a,name:r[2],strings:i,ctor:"."===r[1]?st:"?"===r[1]?at:"@"===r[1]?nt:it}),s.removeAttribute(t)}else t.startsWith(C)&&(o.push({type:6,index:a}),s.removeAttribute(t));if(W.test(s.tagName)){const t=s.textContent.split(C),e=t.length-1;if(e>0){s.textContent=A?A.emptyScript:"";for(let i=0;i<e;i++)s.append(t[i],N()),J.nextNode(),o.push({type:2,index:++a});s.append(t[e],N())}}}else if(8===s.nodeType)if(s.data===P)o.push({type:2,index:a});else{let t=-1;for(;-1!==(t=s.data.indexOf(C,t+1));)o.push({type:7,index:a}),t+=C.length-1}a++}}static createElement(t,e){const i=M.createElement("template");return i.innerHTML=t,i}}function Q(t,e,i=t,s){if(e===G)return e;let a=void 0!==s?i._$Co?.[s]:i._$Cl;const n=O(e)?void 0:e._$litDirective$;return a?.constructor!==n&&(a?._$AO?.(!1),void 0===n?a=void 0:(a=new n(t),a._$AT(t,i,s)),void 0!==s?(i._$Co??=[])[s]=a:i._$Cl=a),void 0!==a&&(e=Q(t,a._$AS(t,e.values),a,s)),e}class tt{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??M).importNode(e,!0);J.currentNode=s;let a=J.nextNode(),n=0,r=0,o=i[0];for(;void 0!==o;){if(n===o.index){let e;2===o.type?e=new et(a,a.nextSibling,this,t):1===o.type?e=new o.ctor(a,o.name,o.strings,this,t):6===o.type&&(e=new rt(a,this,t)),this._$AV.push(e),o=i[++r]}n!==o?.index&&(a=J.nextNode(),n++)}return J.currentNode=M,s}p(t){let e=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}}class et{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=V,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=Q(this,t,e),O(t)?t===V||null==t||""===t?(this._$AH!==V&&this._$AR(),this._$AH=V):t!==this._$AH&&t!==G&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>D(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==V&&O(this._$AH)?this._$AA.nextSibling.data=t:this.T(M.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:i}=t,s="number"==typeof i?this._$AC(t):(void 0===i.el&&(i.el=Z.createElement(X(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{const t=new tt(s,this),i=t.u(this.options);t.p(e),this.T(i),this._$AH=t}}_$AC(t){let e=K.get(t.strings);return void 0===e&&K.set(t.strings,e=new Z(t)),e}k(t){D(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let i,s=0;for(const a of t)s===e.length?e.push(i=new et(this.O(N()),this.O(N()),this,this.options)):i=e[s],i._$AI(a),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=k(t).nextSibling;k(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class it{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,a){this.type=1,this._$AH=V,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=a,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=V}_$AI(t,e=this,i,s){const a=this.strings;let n=!1;if(void 0===a)t=Q(this,t,e,0),n=!O(t)||t!==this._$AH&&t!==G,n&&(this._$AH=t);else{const s=t;let r,o;for(t=a[0],r=0;r<a.length-1;r++)o=Q(this,s[i+r],e,r),o===G&&(o=this._$AH[r]),n||=!O(o)||o!==this._$AH[r],o===V?t=V:t!==V&&(t+=(o??"")+a[r+1]),this._$AH[r]=o}n&&!s&&this.j(t)}j(t){t===V?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class st extends it{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===V?void 0:t}}class at extends it{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==V)}}class nt extends it{constructor(t,e,i,s,a){super(t,e,i,s,a),this.type=5}_$AI(t,e=this){if((t=Q(this,t,e,0)??V)===G)return;const i=this._$AH,s=t===V&&i!==V||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,a=t!==V&&(i===V||s);s&&this.element.removeEventListener(this.name,this,i),a&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class rt{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){Q(this,t)}}const ot=_.litHtmlPolyfillSupport;ot?.(Z,et),(_.litHtmlVersions??=[]).push("3.3.3");const lt=globalThis;class ct extends y{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,i)=>{const s=i?.renderBefore??e;let a=s._$litPart$;if(void 0===a){const t=i?.renderBefore??null;s._$litPart$=a=new et(e.insertBefore(N(),t),t,void 0,i??{})}return a._$AI(t),a})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return G}}ct._$litElement$=!0,ct.finalized=!0,lt.litElementHydrateSupport?.({LitElement:ct});const dt=lt.litElementPolyfillSupport;dt?.({LitElement:ct}),(lt.litElementVersions??=[]).push("4.2.2");const pt=t=>(e,i)=>{void 0!==i?i.addInitializer(()=>{customElements.define(t,e)}):customElements.define(t,e)},ht={attribute:!0,type:String,converter:$,reflect:!1,hasChanged:x},ut=(t=ht,e,i)=>{const{kind:s,metadata:a}=i;let n=globalThis.litPropertyMetadata.get(a);if(void 0===n&&globalThis.litPropertyMetadata.set(a,n=new Map),"setter"===s&&((t=Object.create(t)).wrapped=!0),n.set(i.name,t),"accessor"===s){const{name:s}=i;return{set(i){const a=e.get.call(this);e.set.call(this,i),this.requestUpdate(s,a,t,!0,i)},init(e){return void 0!==e&&this.C(s,void 0,t,e),e}}}if("setter"===s){const{name:s}=i;return function(i){const a=this[s];e.call(this,i),this.requestUpdate(s,a,t,!0,i)}}throw Error("Unsupported decorator location: "+s)};function mt(t){return(e,i)=>"object"==typeof i?ut(t,e,i):((t,e,i)=>{const s=e.hasOwnProperty(i);return e.constructor.createProperty(i,t),s?Object.getOwnPropertyDescriptor(e,i):void 0})(t,e,i)}function gt(t){return mt({...t,state:!0,attribute:!1})}function ft(t){return!(!t.has_update||"notify"===t.method)&&(!!t.app_update||("host"===t.id||!1===t.app_known)&&(t.apt??0)>0)}const vt="Homelab",bt="sensor.homelab_check_homelab_status",$t="sensor.homelab_check_homelab_actions",xt="sensor.homelab_check_homelab_agy",wt=26,yt=!0,_t=3,kt={latency:"sensor.ucg_phat_cloudflare_wan_latency",status:"sensor.ucg_phat_state",wan:"sensor.homelab_check_wan",down:"sensor.homelab_check_wan_download",up:"sensor.homelab_check_wan_upload"},At={cpu:"sensor.proxmox_cpu_usage",memory:"sensor.proxmox_memory_usage_percentage",status:"binary_sensor.proxmox_status"},St={name:"UCG Ultra",temp:"sensor.ucg_phat_ucg_phat_cpu_temperature",cpu:"sensor.ucg_phat_cpu_utilization",clients:"sensor.ucg_phat_clients",status:"sensor.ucg_phat_state"},zt={name:"Dobro",temp:"sensor.gateway_lite_gateway_lite_cpu_temperature",cpu:"sensor.gateway_lite_cpu_utilization",clients:"sensor.gateway_lite_clients",status:"sensor.gateway_lite_state",wan:"sensor.homelab_check_wan_dobro",down:"sensor.homelab_check_wan_dobro_download",up:"sensor.homelab_check_wan_dobro_upload"},Ct=(t,...e)=>e.some(e=>t.id.startsWith(e)),Pt=(t,...e)=>e.includes(t.id),Et=[{key:"services",title:"Servicii",icon:"mdi:puzzle-outline",match:t=>Pt(t,"ha","z2m","frigate")||Ct(t,"cam_","det_")},{key:"storage",title:"Stocare",icon:"mdi:harddisk",match:t=>Ct(t,"store_","smart_")||Pt(t,"rootfs","frigate_disk","lvm_thin")},{key:"host",title:"Host Proxmox",icon:"mdi:chip",match:t=>Pt(t,"mem","swap","oom","systemd","cpu_temp","vzdump")}];function Mt(t){const e=t.title.match(/^(?:VM|LXC) \d+ (.+)$/);return e?e[1]:t.title.replace(/^Storage /,"").replace(/^Camera /,"").replace(/^Detector /,"detector ").replace(/ host$/,"").replace(/^Servicii systemd$/,"systemd")}const Nt={ok:0,warn:1,crit:2},Ot=t=>t.reduce((t,e)=>Nt[e.status]>Nt[t]?e.status:t,"ok"),Dt=new Set(["unavailable","unknown",""]),Rt=new Set(["connected","online","on"]),Ut=new Set(["pending","upgrading","provisioning","adopting","heartbeat_missed"]);class jt{constructor(t,e){this.hass=t,this.config=e}st(t){return t?this.hass.states[t]:void 0}num(t){const e=this.st(t);if(!e||Dt.has(e.state))return;const i=parseFloat(e.state);return isNaN(i)?void 0:i}get registry(){return this.hass.entities}platformIds(t){const e=this.registry;return e?Object.keys(e).filter(i=>e[i].platform===t):Object.keys(this.hass.states)}ignored(t,e){const i=(this.config.ignore??[]).map(t=>String(t).toLowerCase().trim());return!!i.length&&(i.includes(t.toLowerCase())||!!e&&i.includes(e.toLowerCase()))}temp(t){const e=this.num(t);return void 0!==e&&Math.abs(e)>200?e/1e3:e}get internet(){return this.config.internet??{}}get proxmox(){return this.config.proxmox??{}}get gateway(){return this.config.gateway??{}}get remote(){return this.config.remote??{}}watched(){const t=[this.config.entity||bt,this.config.actions_entity||$t,this.config.agy_entity||xt,...Object.values(this.internet),...Object.values(this.proxmox),...Object.values(this.gateway),...Object.values(this.remote)];for(const e of this.guestIds())t.push(e,Tt(e),qt(e));for(const e of this.unifiIds())t.push(e,Lt(e));return t.filter(t=>"string"==typeof t&&t.includes("."))}guestIds(){const t=this.config.guests;return Array.isArray(t)?t:this.platformIds("proxmoxve").filter(t=>/^binary_sensor\..+_status$/.test(t)&&!/_backup_status$/.test(t)&&t!==this.proxmox.status&&!this.isNode(t)&&!!this.hass.states[Tt(t)]&&!Dt.has(this.hass.states[t]?.state??""))}isNode(t){const e=this.hass.entities??{},i=this.hass.devices??{},s=e[t]?.device_id;return!!s&&(i[s]?.identifiers??[]).some(([t,e])=>"proxmoxve"===t&&/_node_/.test(e))}guests(){return this.guestIds().map(t=>{const e=this.st(t);return{id:t,name:(e?.attributes.friendly_name??t).replace(/\s*status$/i,"").trim(),on:"on"===e?.state,cpu:this.num(Tt(t)),mem:this.num(qt(t))}}).filter(t=>!this.ignored(t.id,t.name)).sort((t,e)=>Number(t.on)-Number(e.on)||(e.cpu??0)-(t.cpu??0)||t.name.localeCompare(e.name))}unifiIds(){const t=this.config.unifi;if(Array.isArray(t))return t;const e=this.hass.entities??{},i=this.hass.devices??{};return this.platformIds("unifi").filter(t=>/^sensor\..+_clients$/.test(t)&&!(t=>/wlan/i.test(i[e[t]?.device_id??""]?.model??""))(t)&&!!this.hass.states[t]&&!Dt.has(this.hass.states[t].state))}unifi(){return this.unifiIds().map(t=>{const e=this.st(t),i=e?.attributes.friendly_name??t,s=this.st(Lt(t)),a=s?.state;return{id:t,name:i.replace(/\s*clients$/i,"").trim(),clients:this.num(t),state:a,status:s?Ft(a):"ok"}}).filter(t=>!this.ignored(t.id,t.name)&&!this.ignored(Lt(t.id))).sort((t,e)=>Nt[e.status]-Nt[t.status]||(e.clients??0)-(t.clients??0))}report(){const t=this.st(this.config.entity||bt);if(!t)return;const e=t.attributes,i=Array.isArray(e.checks)?e.checks:[],s=Array.isArray(e.problems)?e.problems:i.filter(t=>"ok"!==t.status&&!t.parent);return{ts:e.ts,overall:["ok","warn","crit"].includes(t.state)?t.state:"warn",problems:s.map(t=>({...t,source:"report"})),checks:i,history:Array.isArray(e.history)?e.history:[],updates:Array.isArray(e.updates)?e.updates:[]}}when(t){if(!t)return{text:"fără raport",stale:!0};const e=new Date(t);if(isNaN(e.getTime()))return{text:t,stale:!1};const i=new Date,s=e.toLocaleTimeString("ro-RO",{hour:"2-digit",minute:"2-digit"}),a=t=>new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime(),n=Math.round((a(i)-a(e))/864e5);return{text:0===n?`azi ${s}`:1===n?`ieri ${s}`:`${e.toLocaleDateString("ro-RO",{day:"2-digit",month:"2-digit"})} ${s}`,stale:(i.getTime()-e.getTime())/36e5>(this.config.stale_hours??wt)}}siteDevices(t){const e=this.hass,i=new Set;if(!t||!e.entities||!e.devices)return i;const s=e.entities[t]?.device_id,a=new Set(s?e.devices[s]?.config_entries??[]:[]);if(!a.size)return i;for(const t of this.unifiIds()){const s=e.entities[t]?.device_id;s&&(e.devices[s]?.config_entries??[]).some(t=>a.has(t))&&i.add(t)}return i}since(t){const e=this.st(t)?.last_changed;if(!e)return"";const i=Math.max(0,Math.round((Date.now()-new Date(e).getTime())/6e4));if(i<60)return`de ${i} min`;const s=Math.round(i/60);return s<48?`de ${s} h`:`de ${Math.round(s/24)} zile`}stateText(t,e){const i=this.st(t)?.state;return!i||Dt.has(i)?e:Rt.has(i)?"conectat":Bt(i)}get wan(){return Vt(this.st(this.internet.wan))}tiles(){const t=this.internet,e=this.wan,i=this.num(t.latency)??e?.latency??void 0,s=e?"offline"===e.status?"crit":"degradat"===e.status?"warn":"ok":this.st(t.status)?Ft(this.st(t.status).state):"ok",a="crit"===s||!!t.latency&&void 0===i,n=a?"crit":void 0!==i&&i>100?"warn":s,r=this.num(t.down)??e?.down,o=this.num(t.up)??e?.up,l=e?.usage?.today?e.usage.today.rx+e.usage.today.tx:void 0,c=e?.vpn?.active??0,d=e&&void 0!==r&&void 0!==o?`↓ ${Kt(r)} ↑ ${Kt(o)} Mbps`:`latență WAN · ${this.stateText(t.status,"WAN")}`,p=e&&[void 0!==l?`azi ${Jt(l)}`:"",c?`VPN ${c} conectat${1===c?"":"i"}`:"",e.outages_24h?`${e.outages_24h} căderi 24h`:""].filter(Boolean).join(" · ")||void 0,h=this.proxmox,u="off"!==this.st(h.status)?.state,m=this.num(h.cpu),g=this.num(h.memory),f=u?void 0!==g&&g>=90?"warn":"ok":"crit";return[{key:"internet",label:"Internet",icon:"mdi:web",value:a&&void 0===i?"Offline":Ht(i),unit:void 0!==i?"ms":void 0,valueClass:a&&void 0===i?"bad":"",sub:d,sub2:p,status:n,spark:e&&t.down&&this.st(t.down)?t.down:t.latency},{key:"proxmox",label:"Proxmox",icon:"mdi:server",value:u?Ht(m):"Offline",unit:u&&void 0!==m?"% CPU":void 0,valueClass:u?"":"bad",sub:`RAM ${Ht(g)}%`,status:f,bar:g,spark:h.cpu},this.gatewayTile("gateway",this.gateway,"mdi:router-network"),this.gatewayTile("remote",this.remote,"mdi:office-building-marker-outline")].filter(t=>!1!==this.config[t.key]?.show)}gatewayTile(t,e,i){const s=this.st(e.status),a=s?Ft(s.state):"ok",n=this.temp(e.temp),r=this.num(e.cpu),o=this.num(e.clients),l=[];if(void 0!==r&&l.push(`CPU ${r.toFixed(0)}%`),void 0!==o&&l.push(`${o.toFixed(0)} clienți`),"remote"===t){void 0!==n&&l.unshift(`${n.toFixed(0)}°C`);const r=s?.state,c=Vt(this.st(e.wan)),d=this.num(e.down)??c?.down,p=this.num(e.up)??c?.up,h=c?.usage?.today?c.usage.today.rx+c.usage.today.tx:void 0,u=c&&void 0!==d&&void 0!==p?`↓ ${Kt(d)} ↑ ${Kt(p)} Mbps`:"";return{key:t,label:e.name??"Remote",icon:i,value:"ok"===a?"Online":"warn"===a&&r?Bt(r):"Offline",valueClass:"ok"===a?"good":"warn"===a?"":"bad",sub:"crit"===a?[this.since(e.status),"nu răspunde"].filter(Boolean).join(" · "):u||l.join(" · ")||"online",sub2:"crit"!==a&&u&&[void 0!==h?`azi ${Jt(h)}`:"",void 0!==o?`${o.toFixed(0)} clienți`:""].filter(Boolean).join(" · ")||void 0,status:a,spark:c&&e.down&&this.st(e.down)?e.down:e.clients}}return{key:t,label:e.name??"Gateway",icon:i,value:"crit"===a?"Offline":Ht(n),unit:"crit"!==a&&void 0!==n?"°C":void 0,valueClass:"crit"===a?"bad":"",sub:"crit"===a?[this.since(e.status),"nu răspunde"].filter(Boolean).join(" · "):l.join(" · "),status:a,spark:e.temp}}liveProblems(t,e,i,s){const a=[],n=this.siteDevices(this.remote.status);for(const e of t){if("ok"===e.status)continue;const t={id:`live_${e.key}`,title:e.label,status:e.status,value:`${e.value}${e.unit?" "+e.unit:""}`,detail:e.sub,source:"live",view:e.key};"proxmox"===e.key&&"Offline"!==e.value&&(t.title="RAM Proxmox",t.value=`${Ht(e.bar)}%`,t.detail="memorie host aproape plină"),"remote"===e.key&&(t.title=`${e.label} ${"crit"===e.status?"offline":e.value}`,t.detail=e.sub,t.effects=i.filter(t=>"ok"!==t.status&&n.has(t.id)&&t.id!==this.remote.clients).map(t=>`${t.name}: ${Bt(t.state??"offline")}`)),a.push(t)}const r=new Set((s?.problems??[]).filter(t=>t.id.startsWith("guest_")).map(t=>Mt(t).toLowerCase()));for(const t of e.filter(t=>!t.on&&!r.has(t.name.toLowerCase())))a.push({id:`live_${t.id}`,title:`Guest ${t.name}`,status:"warn",value:"oprit",source:"live",view:"proxmox"});const o=new Set([this.gateway.clients,this.remote.clients]),l="crit"===t.find(t=>"remote"===t.key)?.status;for(const t of i.filter(t=>!("ok"===t.status||o.has(t.id)||l&&n.has(t.id)))){const e=n.has(t.id);a.push({id:`live_${t.id}`,title:e?`${this.remote.name??"Dobro"} · ${t.name}`:t.name,status:t.status,value:Bt(t.state??"offline"),source:"live",view:e?"remote":"gateway"})}return a}firmware(){const t=this.hass.entities??{},e=this.hass.devices??{},i=i=>new Set(e[t[i??""]?.device_id??""]?.config_entries??[]),s=[["gateway",i(this.gateway.clients??this.gateway.status)],["remote",i(this.remote.clients??this.remote.status)]];return Object.keys(this.hass.states).filter(e=>e.startsWith("update.")&&"unifi"===t[e]?.platform&&"on"===this.hass.states[e].state).map(i=>{const a=this.hass.states[i].attributes,n=e[t[i]?.device_id??""],r=n?.config_entries??[],o=s.find(([,t])=>r.some(e=>t.has(e)))?.[0]??"";return{entity:i,name:n?.name_by_user??n?.name??(a.friendly_name??i).replace(/\s*Firmware$/i,""),installed:a.installed_version,latest:a.latest_version,site:o,inProgress:!!a.in_progress}})}build(){const t=this.firmware(),e=this.tiles().map(e=>t.some(t=>t.site===e.key)?{...e,badge:"update"}:e),i=this.guests(),s=this.unifi(),a=this.report(),n=this.when(a?.ts),r=this.liveProblems(e,i,s,a),o=r.some(t=>"live_proxmox"===t.id),l=(a?.problems??[]).filter(t=>!(o&&"mem"===t.id)),c=[...r,...l].sort((t,e)=>Nt[e.status]-Nt[t.status]);!!!this.hass.states[this.config.entity||bt]||a&&!n.stale||c.push({id:"report_stale",title:a?"Raportul zilnic nu s-a actualizat":"Lipsește raportul zilnic",status:"warn",value:a?n.text:"—",detail:a?"Verifică homelab-check.timer pe Proxmox.":`Nu găsesc ${this.config.entity||bt}.`,source:"report"});const d=this.st(this.config.actions_entity||$t),p=d?.attributes??{},h=this.st(this.config.agy_entity||xt),u=h&&h.attributes.ts?{...h.attributes,status:h.state}:void 0,m=c.filter(t=>"crit"===t.status).length,g=c.filter(t=>"warn"===t.status).length;return{title:this.config.title??vt,tiles:e,guests:i,unifi:s,report:a,reportWhen:n,problems:c,nCrit:m,nWarn:g,sev:m?"crit":g?"warn":"ok",pending:Array.isArray(p.pending)?p.pending:[],history:Array.isArray(p.history)?p.history:[],allowed:Array.isArray(p.allowed)?p.allowed:[],agy:u,hasActions:!!d,firmware:t,wan:this.wan}}}function Tt(t){return t.replace(/^binary_sensor\./,"sensor.").replace(/_status$/,"_cpu_usage")}function qt(t){return t.replace(/^binary_sensor\./,"sensor.").replace(/_status$/,"_memory_usage_percentage")}function Lt(t){return t.replace(/_clients$/,"_state")}function Ft(t){return void 0===t||Rt.has(t)?"ok":Ut.has(t)?"warn":"crit"}const Wt={disconnected:"Offline",offline:"Offline",unavailable:"indisponibil",upgrading:"update",provisioning:"provizionare",pending:"în așteptare",heartbeat_missed:"fără semnal",adopting:"adoptare"};function Bt(t){return Wt[t]??t.replace(/_/g," ")}function Ht(t,e=0){return void 0===t?"—":t.toFixed(e)}async function It(t,e,i){await t.callService("mqtt","publish",{topic:"homelab/actions/cmd",payload:JSON.stringify({id:e,decision:i})})}const Gt={start_guest:"Pornește guest",restart_guest:"Repornește guest",restart_z2m:"Repornește Zigbee2MQTT",restart_mqtt:"Repornește MQTT",test:"Test",update_ct:"Actualizează",update_host:"Actualizează Proxmox",rollback_ct:"Revino la snapshot",reboot_host:"Repornește Proxmox",cleanup:"Curățenie",none:"Nicio acțiune"};function Vt(t){if(!t||Dt.has(t.state))return;const e=t.attributes;return e.ts&&Date.now()-new Date(e.ts).getTime()>3e5?void 0:e}function Kt(t){return t>=100?t.toFixed(0):t.toFixed(1)}function Jt(t){return t>=1e3?`${(t/1e3).toFixed(2)} TB`:t>=100?`${t.toFixed(0)} GB`:t>=10?`${t.toFixed(1)} GB`:`${t.toFixed(2)} GB`}function Xt(t){return Gt[t]??t}function Yt(t){if(!t)return"";const e=new Date(t);if(isNaN(e.getTime()))return t;const i=new Date,s=e.toLocaleTimeString("ro-RO",{hour:"2-digit",minute:"2-digit"}),a=t=>new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime(),n=Math.round((a(i)-a(e))/864e5);return 0===n?`azi ${s}`:1===n?`ieri ${s}`:`${e.toLocaleDateString("ro-RO",{day:"2-digit",month:"2-digit"})} ${s}`}async function Zt(t,e,i=""){await t.callService("mqtt","publish",{topic:"homelab/actions/request",payload:JSON.stringify({action:e,arg:i})})}function Qt(t){return t?t.replace(/^(v|release-)/,"").replace(/[-+~].*$/,""):""}const te=r`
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
`,ee=r`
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
  .tile-sub2 { font-size: 10.5px; opacity: .85; margin-top: 1px; }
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
  .tile-badge {
    margin-left: auto; font-size: 10.5px; font-weight: 700; padding: 1px 7px; border-radius: 999px;
    color: var(--hc-warn); background: color-mix(in srgb, var(--hc-warn) 16%, transparent);
  }
  .tile-hit { cursor: pointer; border-radius: var(--hc-radius-sm, 14px); min-width: 0; display: flex; }
  .tile-hit > .tile { flex: 1; min-width: 0; }
  .tile-hit:hover > .tile { filter: brightness(1.12); }
  .tile-hit:focus-visible { outline: 2px solid var(--hc-accent); outline-offset: 2px; }
  .prob-hit { cursor: pointer; }
  .vd.ok { color: var(--hc-ok); } .vd.warn { color: var(--hc-warn); } .vd.crit { color: var(--hc-crit); }
  .verdict { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border-radius: 12px;
    border: 1px solid color-mix(in srgb, var(--vc) 45%, transparent); background: color-mix(in srgb, var(--vc) 12%, transparent); --vc: var(--hc-ok); }
  .verdict.warn { --vc: var(--hc-warn); }
  .verdict.crit { --vc: var(--hc-crit); }
  .verdict ha-icon { color: var(--vc); --mdc-icon-size: 22px; flex: none; }
  .verdict .v-txt { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .verdict b { font-size: 14px; }
  .verdict span { font-size: 12.5px; opacity: .8; }
  .verdict .v-live { opacity: 1; color: var(--hc-warn); }
  .agy.old { opacity: .6; }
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

  /* pending actions */
  .pend {
    border-radius: 11px; padding: 8px 10px; display: flex; flex-direction: column; gap: 5px;
    background: color-mix(in srgb, var(--hc-accent) 9%, transparent);
    border: 1px solid color-mix(in srgb, var(--hc-accent) 38%, transparent);
  }
  .pend-head { display: flex; align-items: center; gap: 7px; min-width: 0; }
  .pend-head ha-icon { --mdc-icon-size: 17px; color: var(--hc-accent); }
  .pend-title { font-size: 12.5px; font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pend-when { margin-left: auto; font-size: 11px; color: var(--hc-sub); white-space: nowrap; }
  .pend-reason {
    font-size: 11.5px; color: var(--hc-sub); line-height: 1.35;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .pend.full .pend-reason { -webkit-line-clamp: unset; display: block; }
  .pend-btns { display: flex; gap: 6px; flex-wrap: wrap; }
  .btn {
    display: inline-flex; align-items: center; gap: 4px; font: inherit; font-size: 12px; font-weight: 600;
    padding: 5px 11px; border-radius: 999px; cursor: pointer; color: var(--hc-txt);
    background: var(--hc-surface-hi); border: 1px solid var(--hc-line);
  }
  .btn ha-icon { --mdc-icon-size: 15px; }
  .btn.ok { color: var(--hc-ok); border-color: color-mix(in srgb, var(--hc-ok) 45%, transparent); background: color-mix(in srgb, var(--hc-ok) 12%, transparent); }
  .btn:hover { filter: brightness(1.15); }

  /* updates */
  .urows { display: flex; flex-direction: column; gap: 3px; }
  .urow {
    display: grid; grid-template-columns: 8px minmax(70px, 0.9fr) minmax(0, 1fr) minmax(0, 1.3fr) auto;
    gap: 8px; align-items: center; font-size: 12px; padding: 4px 2px; border-bottom: 1px solid var(--hc-line);
    min-height: 28px;
  }
  .urow.warn .dot { background: var(--hc-warn); }
  .urow-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .urow-ver { color: var(--hc-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .urow-ver.new { color: var(--hc-warn); }
  .urow-pk { color: var(--hc-sub); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .urow-act { justify-self: end; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
  .btn.sm { padding: 3px 9px; font-size: 11.5px; }
  .btn.warnb { color: var(--hc-warn); border-color: color-mix(in srgb, var(--hc-warn) 45%, transparent); }
  @container (max-width: 520px) {
    .urow { grid-template-columns: 8px minmax(0, 1fr) auto; row-gap: 0; }
    .urow .dot { grid-row: 1 / span 2; }
    .urow-ver { grid-column: 2; grid-row: 2; font-size: 11px; }
    .urow-pk { display: none; }
    .urow-act { grid-column: 3; grid-row: 1 / span 2; }
  }

  /* agy analysis */
  .agy { display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; }
  .agy-sum { line-height: 1.4; }
  .agy.err .agy-sum { color: var(--hc-warn); }
  .agy-finds { display: flex; flex-direction: column; gap: 4px; }
  .agy-find { display: flex; gap: 7px; align-items: baseline; font-size: 12px; color: var(--hc-sub); line-height: 1.35; }
  .agy-find b { color: var(--hc-txt); font-weight: 600; }
  .agy-act { margin-left: auto; flex: none; align-self: center; }
  .maint { display: flex; align-items: center; gap: 10px; font-size: 12px; color: var(--hc-sub); }
  .maint span:first-child { flex: 1; }
  .clean-done { color: var(--hc-ok); font-size: 11.5px; white-space: nowrap; }
  .pill { flex: none; font-size: 10px; font-weight: 600; padding: 1px 6px; border-radius: 5px; }
  .pill.ok { color: var(--hc-ok); background: color-mix(in srgb, var(--hc-ok) 14%, transparent); }
  .pill.warn { color: var(--hc-warn); background: color-mix(in srgb, var(--hc-warn) 14%, transparent); }
  .agy-meta { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 11.5px; color: var(--hc-sub); }
  .agy-meta b { color: var(--hc-txt); font-weight: 600; }

  /* action history */
  .hrows { display: flex; flex-direction: column; gap: 3px; }
  .hrow {
    display: grid; grid-template-columns: 8px 76px minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1.4fr);
    gap: 8px; align-items: center; font-size: 12px; padding: 4px 2px; border-bottom: 1px solid var(--hc-line);
  }
  .hrow.crit .dot { background: var(--hc-crit); }
  .hrow-when, .hrow-who, .hrow-res { color: var(--hc-sub); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .hrow-what { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`,ie=r`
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
`,se=r`
  .blk.problems, .blk.pending { border: none; padding: 0; }
  .blk.pending { grid-column: 1 / -1; }
  @container homelab-card (min-width: 820px) { .fill > .blk[data-k="updates"] { grid-column: span 2; } }
  .pends { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 6px; }
`;function ae(t,e){return H`<div class="tile ${t.status}">
    <div class="tile-lbl"><ha-icon icon=${t.icon}></ha-icon>${t.label}${t.badge?H`<span class="tile-badge">${t.badge}</span>`:V}</div>
    <div class="tile-val ${t.valueClass??""}">${t.value}${t.unit?H`<span class="u">${t.unit}</span>`:V}</div>
    <div class="tile-sub">${t.sub}</div>
    ${t.sub2?H`<div class="tile-sub tile-sub2">${t.sub2}</div>`:V}
    ${void 0!==t.bar?H`<div class="bar"><i style="width:${Math.min(100,Math.max(0,t.bar))}%" class=${t.bar>=90?"hot":t.bar>=80?"warm":""}></i></div>`:V}
    ${e&&e.length>1?function(t,e){const i=Math.min(...t),s=Math.max(...t)-i||1,a=t.map((e,a)=>`${(a/(t.length-1)*100).toFixed(2)},${(17-(e-i)/s*15).toFixed(2)}`).join(" ");return H`<svg class="spark ${e}" viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true">
    ${I`<polyline points=${a} vector-effect="non-scaling-stroke"></polyline>`}
  </svg>`}(e,t.status):V}
  </div>`}function ne(t,e=!1){return H`<div class="prob ${t.status} ${e?"compact":""}">
    <ha-icon icon=${"crit"===t.status?"mdi:alert-octagon":"mdi:alert"}></ha-icon>
    <span class="prob-title">${t.title}<span class="src">${"live"===t.source?"live":"08:00"}</span></span>
    <span class="prob-val">${t.value}</span>
    ${!e&&t.detail?H`<span class="prob-detail">${t.detail}</span>`:V}
    ${!e&&t.effects?.length?H`<span class="prob-effects">${t.effects.map(t=>H`<span class="eff">↳ ${t}</span>`)}</span>`:V}
  </div>`}function re(t,e,i="ok",s=""){return H`<div class="chip ${i}" title=${s||`${t}${e?": "+e:""}`}>
    <span class="dot"></span><span class="chip-name">${t}</span>${e?H`<span class="chip-val">${e}</span>`:V}
  </div>`}function oe(t,e=!1){const i=t.on?[void 0!==t.cpu?`${t.cpu.toFixed(0)}%`:"",e&&void 0!==t.mem?`RAM ${t.mem.toFixed(0)}%`:""].filter(Boolean).join(" · "):"oprit";return re(t.name,i,t.on?"ok":"warn",`${t.name}: ${t.on?"pornit":"oprit"}${void 0!==t.cpu?` · CPU ${t.cpu.toFixed(1)}%`:""}${void 0!==t.mem?` · RAM ${t.mem.toFixed(0)}%`:""}`)}function le(t,e=!1){const i=void 0!==t.clients?e?`${t.clients.toFixed(0)} clienți`:t.clients.toFixed(0):"";return re(t.name,"ok"===t.status?i:Bt(t.state??"offline"),t.status,`${t.name}: ${"ok"===t.status?`${t.clients??"?"} clienți`:Bt(t.state??"offline")}`)}function ce(t){return re(Mt(t),function(t){return"smart_all"===t.id?t.value:(t.id.startsWith("smart_")||["frigate","z2m","ha","systemd"].includes(t.id))&&"ok"===t.status?"":t.value}(t),t.status,`${t.title}: ${t.value}${t.detail?" — "+t.detail:""}`)}function de(t,e,i,s,a=""){return H`<div class="blk-head">
    <ha-icon icon=${t}></ha-icon><span>${e}</span>${i?H`<span class="tag">${i}</span>`:V}
    ${s?H`<span class="blk-right ${a}">${s}</span>`:V}
  </div>`}const pe=["D","L","Ma","Mi","J","V","S"];function he(t,e=!1){const i=t.slice(-7);return H`<div class="hist ${e?"detailed":""}">
    ${i.map(t=>{const i=new Date(`${t.date}T12:00:00`),s=isNaN(i.getTime())?t.date:pe[i.getDay()],a=(t.n_crit??0)+(t.n_warn??0);return H`<div class="hist-day ${t.overall}" title=${`${t.date}: ${a?(t.titles??[]).join(", "):"ok"}`}>
        <i></i><span>${s}</span>
        ${e?H`<span class="hist-txt">${a?(t.titles??[]).slice(0,3).join(", ")||`${a} probleme`:"ok"}</span>`:V}
      </div>`})}
  </div>`}function ue(t){let e=0;for(let i=t.length-1;i>=0&&"ok"===t[i].overall;i--)e++;return t.length?e===t.length?`fără probleme de ${e} ${1===e?"zi":"zile"}`:e?`ok de ${e} ${1===e?"zi":"zile"}`:"probleme azi":""}function me(t,e,i,s=!1){const a=`${Xt(t.action)}${t.target?` · ${t.target}`:t.arg?` · ${t.arg}`:""}`;return H`<div class="pend ${s?"full":""}">
    <div class="pend-head">
      <ha-icon icon=${"agy"===t.by?"mdi:robot-outline":"mdi:wrench-clock"}></ha-icon>
      <span class="pend-title">${a}</span>
      <span class="src">${t.by??"?"}</span>
      <span class="pend-when">${Yt(t.ts)}</span>
    </div>
    ${t.reason?H`<div class="pend-reason">${t.reason}</div>`:V}
    <div class="pend-btns">
      ${e?H`<span class="muted">${"approve"===e?"Aprobat, se execută…":"Ignorat"}</span>`:H`<button class="btn ok" @click=${e=>i(t.id,"approve",e)}><ha-icon icon="mdi:check"></ha-icon>Aprobă</button>
            <button class="btn" @click=${e=>i(t.id,"ignore",e)}><ha-icon icon="mdi:close"></ha-icon>Ignoră</button>`}
    </div>
  </div>`}function ge(t){return"pending"===t.state?H`<span class="muted">de aprobat</span>`:"requested"===t.state?H`<span class="muted">cerut…</span>`:"done"===t.state&&t.last?H`<span class="clean-done">făcută ${Yt(t.last.ts)}${fe(t.last)?` · ${fe(t.last)}`:""}</span>`:H`<button class="btn sm warnb" title="Cache apt, jurnale, loguri vechi și kernel-uri vechi (host + LXC). Cere aprobare." @click=${t.onRequest}>
    <ha-icon icon="mdi:broom"></ha-icon>${t.last?"Curăță din nou":"Curăță"}
  </button>`}const fe=t=>(t.result??"").split(":")[0].trim(),ve=t=>/^cur[aă][tț]enie/i.test(t.trim());function be(t,e,i,s,a="idle"){const n=t.app_update&&t.latest?`${Qt(t.installed)} → ${Qt(t.latest)}`:Qt(t.installed),r=t.apt?`${t.apt} pachete${t.security?` (${t.security} securitate)`:""}`:"",o="notify"===t.method,l="host"===t.id?"update_host":"update_ct",c="host"===t.id?"":t.id,d=ft(t);return H`<div class="urow ${d?"warn":"ok"}">
    <span class="dot"></span>
    <span class="urow-name">${t.name}</span>
    <span class="urow-ver ${t.app_update?"new":""}">${n}</span>
    <span class="urow-pk">${[r,t.note].filter(Boolean).join(" · ")}</span>
    <span class="urow-act">
      ${o&&t.has_update?H`<span class="muted">manual</span>`:d?o?H`<span class="muted">manual</span>`:i?H`<span class="muted">de aprobat</span>`:e?H`<span class="muted">cerut…</span>`:H`<button class="btn sm" @click=${t=>s(l,c,t)}>
            <ha-icon icon="mdi:update"></ha-icon>Actualizează
          </button>`:H`<span class="muted">La zi</span>`}
      ${"host"!==t.id?function(t,e,i){const s=t.rollback;if(!s||Date.now()/1e3-s.at>172800)return V;const a=Yt(new Date(1e3*s.at).toISOString()),n="snapshot"===s.to?`la starea de dinainte de update-ul din ${a}`:`la ${Qt(s.to)} (update din ${a})`;return"pending"===e?H`<span class="muted">revenire de aprobat</span>`:"requested"===e?H`<span class="muted">revenire cerută…</span>`:H`<button class="btn sm warnb" title=${`Revino ${n}. Cere aprobare.`}
    @click=${e=>i("rollback_ct",t.id,e)}><ha-icon icon="mdi:undo-variant"></ha-icon>Revino</button>`}(t,a,s):V}
    </span>
  </div>`}function $e(t,e,i){return H`<div class="urow warn">
    <span class="dot"></span>
    <span class="urow-name">${t.name}</span>
    <span class="urow-ver new">${Qt(t.installed)} → ${Qt(t.latest)}</span>
    <span class="urow-pk">firmware UniFi</span>
    <span class="urow-act">
      ${e||t.inProgress?H`<span class="muted">se actualizează…</span>`:H`<button class="btn sm" @click=${e=>i(t.entity,e)}>
            <ha-icon icon="mdi:download"></ha-icon>Actualizează
          </button>`}
    </span>
  </div>`}function xe(t,e=0){const i=t.filter(ft).length+e;return i?`${i} cu update`:"totul la zi"}function we(t){const e=t.ts?new Date(t.ts).getHours():8,i=e>=7&&e<=9?"Verificarea de dimineață":"Ultima verificare",s=(t.problems??[]).filter(t=>"ok"!==t.status);if(!s.length){const e=t.checks?.length??0;return{name:i,short:"trecută",text:e?`toate cele ${e} verificări sunt ok`:"nicio problemă",sev:"ok"}}const a=s.filter(t=>"crit"===t.status).length;return{name:i,short:`${s.length} ${1===s.length?"problemă":"probleme"}`,text:s.map(t=>t.title).join(", ")+(a?` (${a} ${1===a?"critică":"critice"})`:""),sev:Ot(s)}}const ye={internet:"Internet",proxmox:"Proxmox",gateway:"UCG Ultra",remote:"Dobro"},_e={internet:"mdi:web",proxmox:"mdi:server",gateway:"mdi:router-network",remote:"mdi:office-building-marker-outline"},ke=new Set(["unavailable","unknown",""]),Ae=new Set(["connected","online","on"]),Se=t=>/wlan/i.test(t?.model??"");function ze(t){return t.entities??{}}function Ce(t){return t.devices??{}}function Pe(t,e){return e?t.states[e]:void 0}function Ee(t,e){const i=Pe(t,e);if(!i||ke.has(i.state))return;const s=parseFloat(i.state);return isNaN(s)?void 0:s}let Me={};const Ne=t=>new RegExp(`^${t.replace(/[.+?^${}()|[\]\\]/g,"\\$&").replace(/\*/g,".*")}$`);function Oe(t,e){const i=ze(t),s=Ce(t),a=e?i[e]?.device_id:void 0;if(!e)return[];const n=new Set(a?[a]:[]);if(a)for(const[t,e]of Object.entries(s))e.parent_device_id===a&&n.add(t);const r=i[e]?.platform,o="unifi"===r?e.split(".")[1]?.replace(/_(clients|cpu_utilization|memory_utilization|state|uptime)$/,""):"",l=new Set(Object.keys(i).filter(t=>!i[t].hidden&&(n.has(i[t].device_id??"")||(t=>!!o&&i[t].platform===r&&t.split(".")[1].startsWith(`${o}_`))(t)))),c=function(t,e){if(Me[e])return Me[e];const i=ze(t),s=i[e]?.device_id,a=Object.keys(Me).find(t=>!!s&&i[t]?.device_id===s);return a?Me[a]:void 0}(t,e);if(c?.include?.length){const e=c.include.map(Ne);for(const s of new Set([...Object.keys(i),...Object.keys(t.states)]))e.some(t=>t.test(s))&&l.add(s)}const d=(c?.exclude??[]).map(Ne);return[...l].filter(t=>!d.some(e=>e.test(t)))}function De(t,e){return t.find(t=>e.test(t))}function Re(t,e=0){return void 0===t?"—":t.toFixed(e)}function Ue(t,e){const i=Ee(t,e);return void 0!==i&&Math.abs(i)>200?i/1e3:i}function je(t,e){const i=Pe(t,e);if(!i||ke.has(i.state))return"—";let s;const a=Number(i.state);if(isNaN(a)){const t=Date.parse(i.state);if(isNaN(t))return i.state;s=(Date.now()-t)/1e3}else s=a;const n=Math.floor(s/86400),r=Math.floor(s%86400/3600),o=Math.floor(s%3600/60);return n?`${n}z ${r}h`:r?`${r}h ${o}m`:`${o}m`}function Te(t){return!t||ke.has(t)?"crit":Ae.has(t)?"ok":["disconnected","offline","off"].includes(t)?"crit":"warn"}function qe(t,e){return H`<span class="pill ${t}">${e}</span>`}function Le(t,e,i="",s=""){return H`<div class="dm"><span class="dm-l">${t}</span><span class="dm-v ${s}">${e}</span>${i?H`<span class="dm-s">${i}</span>`:V}</div>`}function Fe(t,e){return H`<div class="drow"><span>${t}</span><span>${e}</span></div>`}function We(t,e,i){return(Pe(t,e)?.attributes.friendly_name??e).replace(i,"").trim()}function Be(t,e){const i=(e.internet??{}).latency,s=Oe(t,i).filter(e=>/_wan_latency$/.test(e)&&!!t.states[e]),a=s.length?s:[i];return i&&!a.includes(i)&&a.unshift(i),a.filter(t=>!!t)}function He(t,e){return[e?.down,e?.up].filter(e=>!!e&&!!t.states[e])}const Ie=["#4fd1a5","#6aa8ff","#e0b25a","#c58af9"];function Ge(t,e,i="ms",s=Ie){const a=t.map(t=>e[t]??[]).filter(t=>t.length>1);if(!a.length)return H`<div class="muted">Se încarcă istoricul…</div>`;const n=a.flat(),r=1.1*Math.max(...n)||1;return H`<div class="dchart-wrap">
    <span class="ax ax-top">${r>=10?r.toFixed(0):r.toFixed(1)} ${i}</span>
    <span class="ax ax-bot">0 ${i}</span>
    <span class="ax ax-l">acum 24h</span>
    <span class="ax ax-r">acum</span>
    <svg class="dchart" viewBox="0 0 ${300} ${60}" preserveAspectRatio="none" aria-label=${"ms"===i?"Latență WAN 24h":"Trafic WAN 24h"}>
    ${t.map((t,i)=>{const a=e[t]??[];if(a.length<2)return V;const n=a.map((t,e)=>`${(e/(a.length-1)*300).toFixed(1)},${(60-t/r*56).toFixed(1)}`).join(" ");return I`<polyline points=${n} fill="none" stroke=${s[i%s.length]} stroke-width="1.5" vector-effect="non-scaling-stroke"></polyline>`})}
  </svg></div>`}function Ve(t){const e=Math.floor(t/86400),i=Math.floor(t%86400/3600),s=Math.floor(t%3600/60);return e?`${e}z ${i}h`:i?`${i}h ${s}m`:`${s}m ${Math.floor(t%60)}s`}function Ke(t){return null==t?"—":t>=1e9?`${(t/1e9).toFixed(1)} GB`:t>=1e6?`${(t/1e6).toFixed(0)} MB`:`${(t/1e3).toFixed(0)} kB`}function Je(t){const e=new Date(t),i=t=>String(t).padStart(2,"0");return`${i(e.getDate())}.${i(e.getMonth()+1)} ${i(e.getHours())}:${i(e.getMinutes())}`}const Xe=["#6aa8ff","#4fd1a5"];function Ye(t,e,i={},s=!1){const a=t.hass,n=He(a,i),r=e.port??{},o=[r.rx_errors,r.tx_errors,r.rx_dropped,r.tx_dropped].map(t=>t??0),l=[...e.days??[]].reverse().slice(0,7),c=e.vpn??{},d=c.openvpn??[],p=e.speedtest;return H`
    ${de("mdi:swap-vertical","Trafic","live",e.peak24?`vârf 24h ↓ ${Kt(e.peak24.down??0)} · ↑ ${Kt(e.peak24.up??0)} Mbps`:"")}
    <div class="dgrid">
      ${Le("Download",void 0!==e.down?`${Kt(Ee(a,i.down)??e.down)} Mbps`:"—")}
      ${Le("Upload",void 0!==e.up?`${Kt(Ee(a,i.up)??e.up)} Mbps`:"—")}
      ${void 0!==e.availability&&null!==e.availability?Le("Disponibil 24h",`${Re(e.availability,e.availability%1?1:0)}%`,`${e.outages_24h??0} căderi`,e.availability>=99.9?"ok":e.availability>=99?"warn":"crit"):V}
      ${p?Le("Speedtest",`${Kt(p.down??0)} / ${Kt(p.up??0)}`,`Mbps · ${p.ping??"?"} ms${p.at?` · ${Je(p.at).slice(6)}`:""}`):V}
    </div>
    ${n.length?H`${Ge(n,t.history,"Mbps",Xe)}
      <div class="legend"><span><i style="background:${Xe[0]}"></i>download</span><span><i style="background:${Xe[1]}"></i>upload</span><span class="muted">ultimele 24h</span></div>`:V}
    ${e.usage?H`${de("mdi:database-arrow-down","Consum de date","","")}
          ${e.usage.today?Fe("Azi",H`${Jt(e.usage.today.rx+e.usage.today.tx)} <span class="muted">↓ ${Jt(e.usage.today.rx)} · ↑ ${Jt(e.usage.today.tx)}</span>`):V}
          ${l.map(t=>Fe(Je(`${t.d}T12:00:00`).slice(0,5),H`${Jt(t.rx+t.tx)} <span class="muted">↓ ${Jt(t.rx)} · ↑ ${Jt(t.tx)}</span>`))}
          ${e.usage.month?Fe("Luna asta",H`${Jt(e.usage.month.rx+e.usage.month.tx)} <span class="muted">↓ ${Jt(e.usage.month.rx)} · ↑ ${Jt(e.usage.month.tx)}</span>`):V}`:V}
    ${void 0!==r.speed?H`${de("mdi:ethernet","Port WAN","",`${r.idx?`port ${r.idx}`:r.name??""}`)}
          ${Fe("Legătură",qe(!1===r.up?"crit":"ok",`${r.speed>=1e3?r.speed/1e3+" Gbps":`${r.speed} Mbps`}${r.full_duplex?", full duplex":", half duplex"}${r.media?` · ${r.media}`:""}`))}
          ${Fe("Erori / pierderi",qe(o[0]+o[1]?"warn":"ok",`rx ${o[0]} · tx ${o[1]} / rx ${o[2]} · tx ${o[3]}`))}
          <div class="muted">Totaluri de la pornirea gateway-ului. Câteva pachete pierdute sunt normale; verificarea de dimineață semnalează doar creșterile.</div>`:V}
    ${de("mdi:alert-outline","Căderi WAN","","ultimele 7 zile")}
    ${(e.outages??[]).length?(e.outages??[]).map(t=>Fe(`${Je(t.ts)}${t.site?` · ${t.site}`:" · WAN"}`,qe(t.duration_s>=300?"crit":"warn",`offline ${Ve(t.duration_s)}`))):H`<div class="muted">Nicio cădere înregistrată.</div>`}
    ${(e.sites??[]).length?H`${de("mdi:transit-connection-variant","Alte site-uri","live","ping prin tunel")}
          ${(e.sites??[]).map(t=>Fe(t.name,t.up?qe(t.loss?"warn":"ok",`online · ${t.latency??"?"} ms${t.loss?` · ${t.loss}% pierderi`:""}`):qe("crit","offline"+(t.since?` de ${Ve(Date.now()/1e3-t.since)}`:""))))}`:V}
    ${d.length?H`${de("mdi:vpn","VPN","live",d.length?`${c.active??0} conectați`:"")}
          ${d.map(t=>Fe(t.name,qe(t.enabled?"ok":"warn",t.enabled?"activ":"oprit")))}
          ${(c.clients??[]).map(t=>Fe(t.name,H`<span class="muted">${[t.ip,t.uptime?`de ${Ve(t.uptime)}`:"",t.rx||t.tx?`↓ ${Ke(t.tx)} ↑ ${Ke(t.rx)}`:""].filter(Boolean).join(" · ")}</span>`))}
          ${d.length&&!(c.clients??[]).length?H`<div class="muted">Niciun client conectat acum.</div>`:V}
`:V}
    ${s?H`${de("mdi:lan-connect","Legătura WAN","","")}
          ${Fe("Stare WAN",qe("offline"===e.status?"crit":"degradat"===e.status?"warn":"ok","online"===e.status?"conectat":e.status??"?"))}
          ${e.isp?Fe("Furnizor",`${e.isp}${e.type?` · ${e.type}`:""}`):V}
          ${e.ip?Fe("IP public",e.ip):V}
          ${e.uptime_s?Fe("Conectat neîntrerupt",Ve(e.uptime_s)):V}
          ${void 0!==e.latency&&null!==e.latency?Fe("Latență medie 24h",`${e.latency} ms`):V}`:V}
  `}let Ze="cpu";function Qe(t){const e=t.hass,i=t.config.proxmox??{},s=Oe(e,i.cpu),a=Ee(e,De(s,/_memory_usage$/)),n=Ee(e,De(s,/_max_memory_usage$/)),r=Ee(e,De(s,/_disk_usage$/)),o=Ee(e,De(s,/_max_disk_usage$/)),l=Ee(e,De(s,/_max_cpu$/)),c=Pe(e,De(s,/_last_backup$/))?.state,d="on"===Pe(e,De(s,/_backup_status$/))?.state,p=t.model.report?.updates.find(t=>"host"===t.id),h=function(t,e){const i=Ce(t),s=ze(t);return e.guests.map(e=>{const a=e.id.replace(/^binary_sensor\./,"").replace(/_status$/,""),n=s[e.id]?.device_id,r=(n?i[n]?.identifiers??[]:[]).map(t=>t[1]).find(t=>/_(container|qemu|vm)_\d+$/.test(t))??"",o=r.match(/_(container|qemu|vm)_(\d+)$/),l=Ee(t,`sensor.${a}_disk_usage`),c=Ee(t,`sensor.${a}_max_disk_usage`);return{base:a,name:e.name,vmid:o?.[2]??"",kind:o?"container"===o[1]?"LXC":"VM":"",on:e.on,cpu:e.cpu,mem:e.mem,memGb:Ee(t,`sensor.${a}_memory_usage`),disk:void 0!==l&&c?l/c*100:void 0,diskTxt:void 0!==l&&c?`${Re(l,1)} / ${Re(c,0)} GiB`:"—",up:je(t,`sensor.${a}_uptime`),netIn:Ee(t,`sensor.${a}_network_input`),netOut:Ee(t,`sensor.${a}_network_output`)}})}(e,t.model),u=[...h].sort((t,e)=>"id"===Ze?Number(t.vmid)-Number(e.vmid):(("cpu"===Ze?e.cpu:"mem"===Ze?e.mem:e.disk)??-1)-(("cpu"===Ze?t.cpu:"mem"===Ze?t.mem:t.disk)??-1)),m=h.filter(t=>t.on).length,g=(t.model.report?.checks??[]).filter(t=>t.id.startsWith("store_")||"lvm_thin"===t.id||"rootfs"===t.id).filter(t=>!isNaN(parseFloat(String(t.value)))).sort((t,e)=>parseFloat(String(e.value))-parseFloat(String(t.value))),f=c&&!ke.has(c)?new Date(c):void 0,v=(e,i)=>H`<button class="th ${Ze===e?"on":""}" @click=${i=>{i.stopPropagation(),Ze=e,t.onExpand(t.expanded)}}>${i}${Ze===e&&"id"!==e?" ↓":""}</button>`;return H`
    <div class="dgrid">
      ${Le("CPU",`${Re(Ee(e,i.cpu))}%`,l?`${Re(l)} nuclee`:"")}
      ${Le("RAM",`${Re(Ee(e,i.memory))}%`,void 0!==a&&n?`${Re(a,1)} / ${Re(n,1)} GiB`:"",(Ee(e,i.memory)??0)>=90?"warn":"")}
      ${Le("Disk root",void 0!==r&&o?`${Re(r/o*100)}%`:"—",void 0!==r&&o?`${Re(r)} / ${Re(o)} GiB`:"")}
      ${Le("Uptime",je(e,De(s,/_uptime$/)),p?.installed?`PVE ${p.installed}`:"")}
      ${De(s,/_last_backup$/)?Le("Ultimul backup",f?f.toLocaleDateString("ro-RO",{day:"2-digit",month:"2-digit"})+" "+f.toLocaleTimeString("ro-RO",{hour:"2-digit",minute:"2-digit"}):"—",d?"cu erori":"OK",d?"crit":"ok"):V}
    </div>
    ${de("mdi:server","Guest-uri","live",`${m}/${h.length} pornite`,m===h.length?"ok":"warn")}
    <div class="gtable">
      <div class="gh">${v("id","ID")}<span>Nume</span>${v("cpu","CPU")}${v("mem","RAM")}${v("disk","Disk")}</div>
      ${u.map(e=>{const i=t.expanded===e.base,s=`${e.on?"restart_guest":"start_guest"}:${e.vmid}`;return H`<div class="gr ${i?"open":""} ${e.on?"":"off"}" @click=${s=>{s.stopPropagation(),t.onExpand(i?"":e.base)}}>
            <span class="gid">${e.vmid}</span>
            <span class="gname"><span class="dot ${e.on?"ok":"crit"}"></span>${e.name}<span class="gk">${e.kind}</span></span>
            <span>${e.on?`${Re(e.cpu)}%`:"—"}</span>
            <span class=${(e.mem??0)>=90?"warn":""}>${e.on?`${Re(e.mem)}%`:"—"}</span>
            <span class=${(e.disk??0)>=90?"warn":""}>${void 0!==e.disk?`${Re(e.disk)}%`:"—"}</span>
          </div>
          ${i?H`<div class="gx">
                ${Fe("Stare",qe(e.on?"ok":"crit",e.on?"pornit":"oprit"))}
                ${Fe("Uptime",e.up)}
                ${Fe("RAM",void 0!==e.memGb?`${Re(e.memGb,2)} GiB (${Re(e.mem)}%)`:"—")}
                ${Fe("Disk",e.diskTxt)}
                ${Fe("Rețea (total)",void 0!==e.netIn?`↓ ${Re(e.netIn,1)} GiB · ↑ ${Re(e.netOut,1)} GiB`:"—")}
                ${e.vmid&&"112"!==e.vmid?H`<div class="gx-act">
                      ${t.requested.has(s)?H`<span class="muted">cerut · aprobi pe telefon</span>`:H`<button class="btn sm" @click=${i=>{i.stopPropagation(),t.onRequest(e.on?"restart_guest":"start_guest",e.vmid)}}>
                            <ha-icon icon=${e.on?"mdi:restart":"mdi:play"}></ha-icon>${e.on?"Repornește":"Pornește"}
                          </button>
                          <span class="muted">${e.on?"cere aprobare pe telefon":""}</span>`}
                    </div>`:V}
              </div>`:V}`})}
    </div>
    ${g.length?H`${de("mdi:database","Stocare","08:00","")}
          <div class="dbars">${g.map(t=>function(t,e,i){const s=Math.min(100,Math.max(0,e??0));return H`<div class="dbar">
    <div class="dbar-h"><span>${t}</span><span>${i}</span></div>
    <div class="bar"><i style="width:${s}%" class=${s>=90?"hot":s>=80?"warm":""}></i></div>
  </div>`}(Mt(t),parseFloat(String(t.value)),String(t.value??"")))}</div>`:V}
  `}const ti={};function ei(t,e){const i=t.hass,s=De(e,/^update\./),a=Pe(i,s),n=a?.attributes.installed_version,r=a?.attributes.latest_version,o=!!a?.attributes.in_progress,l=De(e,/^button\..+_restart$/),c=e=>!!e&&t.pressed.has(e);return s||l?H`<div class="fw">
      <span>${n?`Firmware ${n}`:"Firmware necunoscut"}</span>
      ${o||c(s)?H`<span class="pill warn">se actualizează…</span>`:"on"===a?.state&&s?H`<button class="btn sm warnb" @click=${e=>{e.stopPropagation(),t.onPress(s,"update")}}>
            <ha-icon icon="mdi:download"></ha-icon>Actualizează la ${r}
          </button>`:s&&n?H`<span class="pill ok">La zi</span>`:V}
      ${l?c(l)?H`<span class="pill warn">repornește…</span>`:H`<button class="btn sm" @click=${e=>{e.stopPropagation(),t.onPress(l,"button")}}>
              <ha-icon icon="mdi:restart"></ha-icon>Repornește
            </button>`:V}
    </div>`:H``}let ii="";function si(t,e){const i=t.hass,s=Oe(i,e),a=Pe(i,De(s,/^sensor\..+_state$/))?.state,n=Ee(i,De(s,/_cpu_utilization$/)),r=Ee(i,De(s,/_memory_utilization$/)),o=Ue(i,De(s,/_temperature$/)),l=Ee(i,e),c=t=>Number(t.match(/_(\d+)$/)?.[1]??1),d=s.filter(t=>/^sensor\..+_poe_power(_\d+)?$/.test(t)).sort((t,e)=>c(t)-c(e)).map((t,e)=>{const a=t.match(/_poe_power(_\d+)?$/)?.[1]??"",n=t.slice(7).replace(/_poe_power(_\d+)?$/,""),r=t=>s.includes(t)?t:void 0,o=r(`switch.${n}_poe${a}`),l=r(`switch.${n}${a}`);return{id:t,n:e+1,w:Ee(i,t),cycle:r(`button.${n}_power_cycle${a}`),poeSw:o,portSw:l,speed:r(`sensor.${n}_link_speed${a}`),poeOn:!o||"off"!==Pe(i,o)?.state,portOn:!l||"off"!==Pe(i,l)?.state}}),p=new Set(d.map(t=>t.speed).filter(Boolean)),h=s.filter(t=>/^sensor\..+_link_speed(_\d+)?$/.test(t)&&!/poe_in/.test(t)&&!!i.states[t]&&!p.has(t)).sort((t,e)=>c(t)-c(e)),u=De(s,/^light\..+_led$/),m="on"===Pe(i,u)?.state,g=t=>t.poeOn&&t.portOn,f=d.reduce((t,e)=>t+(g(e)?e.w??0:0),0),v=d.filter(t=>g(t)&&(t.w??0)>.05).length,b=d.find(t=>t.id===ii),$=ze(i)[e]?.device_id,x=($?Ce(i)[$]?.name_by_user??Ce(i)[$]?.name:void 0)??"",w=Te(a),y=e=>!!e&&t.pressed.has(e);return H`
    ${ei(t,s)}
    <div class="dgrid">
      ${Le("Stare","ok"===w?"Online":Bt(a??"offline"),`uptime ${je(i,De(s,/_uptime$/))}`,w)}
      ${void 0!==n?Le("CPU",`${Re(n)}%`):V}
      ${void 0!==r?Le("RAM",`${Re(r)}%`):V}
      ${void 0!==o?Le("Temp",`${Re(o)} °C`):V}
      ${Le("Clienți",Re(l))}
      ${d.length?Le("PoE total",`${Re(f,1)} W`,`${v} / ${d.length} porturi active`):V}
    </div>
    ${d.length?H`${de("mdi:flash","Porturi PoE","live","apasă pe un port")}
          <div class="poe">${d.map(e=>H`<div class="pp ${g(e)&&(e.w??0)>.05?"on":""}" role="button" tabindex="0"
              @click=${i=>{i.stopPropagation(),ii=e.id,t.onExpand(t.expanded)}}>
              <span class="pp-l"><b>Port ${e.n}</b> <span class="muted">${g(e)&&void 0!==e.w?`${Re(e.w,1)} W`:"—"}</span>
                ${e.portOn?e.poeOn?V:H`<span class="pill">PoE oprit</span>`:H`<span class="pill crit">port oprit</span>`}</span>
              ${e.cycle&&g(e)?y(e.cycle)?H`<span class="pill warn">reset…</span>`:H`<button class="icon-btn sm" title="Power cycle port ${e.n}" aria-label="Power cycle port ${e.n}"
                      @click=${i=>{i.stopPropagation(),t.onPress(e.cycle,"button")}}><ha-icon icon="mdi:power-cycle"></ha-icon></button>`:V}
            </div>`)}</div>
          ${b?H`<div class="pop-ov" @click=${e=>{e.stopPropagation(),ii="",t.onExpand(t.expanded)}}>
                <div class="pop" role="dialog" aria-label="Port ${b.n}" @click=${t=>t.stopPropagation()}>
                  <div class="pop-h">
                    <div><b>Port ${b.n}</b><span class="muted">${x}</span></div>
                    <button class="icon-btn sm" aria-label="Închide" @click=${e=>{e.stopPropagation(),ii="",t.onExpand(t.expanded)}}>
                      <ha-icon icon="mdi:close"></ha-icon></button>
                  </div>
                  <div class="dgrid">
                    ${Le("Consum",g(b)&&void 0!==b.w?`${Re(b.w,1)} W`:"—")}
                    ${Le("Viteză",b.speed?(t=>{const e=Ee(i,t);return void 0===e?"—":e?e>=1e3?`${Re(e/1e3,e%1e3?1:0)} Gbps`:`${Re(e)} Mbps`:"neconectat"})(b.speed):"—",b.speed?"":"senzor indisponibil")}
                  </div>
                  ${b.poeSw?H`<div class="pop-r"><span>PoE (alimentare)<small>alimentează dispozitivul din port</small></span>
                        <ha-switch .checked=${b.poeOn} @change=${e=>{e.stopPropagation(),t.onPress(b.poeSw,"switch")}}></ha-switch></div>`:V}
                  ${b.portSw?H`<div class="pop-r"><span>Port activ<small>oprit = fără date și fără PoE</small></span>
                        <ha-switch .checked=${b.portOn} @change=${e=>{e.stopPropagation(),t.onPress(b.portSw,"switch")}}></ha-switch></div>`:V}
                  ${b.cycle?H`<div class="pop-r"><span>Power cycle<small>taie alimentarea câteva secunde</small></span>
                        ${y(b.cycle)?H`<span class="pill warn">reset…</span>`:H`<button class="btn sm" ?disabled=${!g(b)} @click=${e=>{e.stopPropagation(),t.onPress(b.cycle,"button")}}>
                              <ha-icon icon="mdi:power-cycle"></ha-icon>Repornește</button>`}</div>`:V}
                </div>
              </div>`:V}
          ${h.length||p.size?V:H`<div class="muted">Viteza pe port nu apare: senzorii de link speed ai dispozitivului sunt dezactivați în HA. Dacă îi activezi, apar aici automat.</div>`}`:V}
    ${h.length?H`${de("mdi:ethernet","Viteză porturi","live","")}
          ${h.map((t,e)=>{const s=Ee(i,t);return Fe(`Port ${e+1}`,s?s>=1e3?`${Re(s/1e3,s%1e3?1:0)} Gbps`:`${Re(s)} Mbps`:H`<span class="muted">neconectat</span>`)})}`:V}
    ${function(t,e){const i=ze(t),s=i[e]?.device_id,a=(s?Ce(t)[s]?.connections??[]:[]).find(t=>"mac"===t[0])?.[1]?.toLowerCase();if(!a)return V;const n=Object.keys(t.states).filter(t=>t.startsWith("device_tracker.")&&"unifi"===i[t]?.platform).map(e=>t.states[e]).filter(t=>"home"===t.state&&!t.attributes.is_wired&&String(t.attributes.ap_mac??"").toLowerCase()===a);if(!n.length)return V;const r={ng:"2.4 GHz",na:"5 GHz","6e":"6 GHz"},o=t=>{const e=new Map;for(const i of t){const t=r[String(i.attributes.radio)]??String(i.attributes.radio??"?");e.set(t,(e.get(t)??0)+1)}return[...e].sort((t,e)=>t[0].localeCompare(e[0])).map(([t,e])=>`${t}: ${e}`).join(" · ")},l=new Map;for(const t of n){const e=String(t.attributes.essid??"?");l.set(e,[...l.get(e)??[],t])}return H`${de("mdi:wifi","Clienți WiFi","live",o(n))}
    ${[...l].sort((t,e)=>t[0].localeCompare(e[0])).map(([t,e])=>Fe(t,H`<span title=${e.map(t=>String(t.attributes.friendly_name??t.entity_id)).sort().join("\n")}>${e.length} ${1===e.length?"client":"clienți"}<span class="muted"> · ${o(e)}</span></span>`))}`}(i,e)}
    ${u?H`${de("mdi:led-on","LED","","")}
          ${Fe("LED dispozitiv",H`<button class="btn sm" @click=${e=>{e.stopPropagation(),t.onPress(u,"light")}}>${m?"Pornit":"Oprit"}</button>`)}`:V}
  `}function ai(t,e,i){const s=t.hass,a=Oe(s,e.clients??e.cpu),n=Pe(s,e.status)?.state,r=a.filter(t=>/^sensor\..+_port_\d+_link_speed$/.test(t)).sort((t,e)=>Number(t.match(/_port_(\d+)_/)[1])-Number(e.match(/_port_(\d+)_/)[1])),o=i?a.filter(t=>/_wan_latency$/.test(t)&&!!s.states[t]):[],l=function(t,e){const i=ze(t),s=Ce(t),a=e?i[e]?.device_id:void 0,n=new Set(a?s[a]?.config_entries??[]:[]);if(!n.size)return[];const r=new Map;for(const[e,a]of Object.entries(s)){if(!Se(a)||!(a.config_entries??[]).some(t=>n.has(t)))continue;const s=Object.keys(i).filter(t=>i[t].device_id===e),o=s.find(t=>t.startsWith("sensor."));if(!o)continue;const l=s.find(t=>t.startsWith("switch.")),c=a.name_by_user??a.name??o,d=!!t.states[o]&&!ke.has(t.states[o].state),p={id:o,name:c,clients:Ee(t,o),on:"off"!==Pe(t,l)?.state,live:d},h=r.get(c.toLowerCase());(!h||!h.live&&d)&&r.set(c.toLowerCase(),p)}return[...r.values()].sort((t,e)=>t.name.localeCompare(e.name))}(s,e.clients),c=function(t,e){const i=ze(t),s=Ce(t),a=e?i[e]?.device_id:void 0,n=new Set(a?s[a]?.config_entries??[]:[]);return n.size?Object.keys(i).filter(t=>"unifi"===i[t].platform&&/^sensor\..+_clients$/.test(t)&&i[t].device_id!==a).filter(t=>{const e=s[i[t].device_id??""];return!Se(e)&&(e?.config_entries??[]).some(t=>n.has(t))}).map(e=>{const i=Oe(t,e),s=De(i,/^update\./);return{id:e,name:We(t,e,/\s*clients$/i),state:Pe(t,De(i,/^sensor\..+_state$/))?.state,clients:Ee(t,e),upd:s?Pe(t,s)?.state:void 0}}).sort((t,e)=>Number("ok"===Te(t.state))-Number("ok"===Te(e.state))||t.name.localeCompare(e.name)):[]}(s,e.clients),d=Ue(s,e.temp),p=ti[t.view??""]??"",h=Vt(Pe(s,e.wan)),u=ze(s)[e.clients??""]?.device_id,m=[{id:"",name:(u?Ce(s)[u]?.name_by_user??Ce(s)[u]?.name:void 0)??t.title??"Gateway",state:n},...c.map(t=>({id:t.id,name:t.name,state:t.state}))],g=c.length?H`<div class="dtabs">${m.map(e=>H`<button class="dtab ${p===e.id?"on":""}" @click=${i=>{i.stopPropagation(),ti[t.view??""]=e.id,t.onExpand(t.expanded)}}>
          <span class="dot ${Te(e.state)}"></span>${e.name}
        </button>`)}</div>`:V;return p&&c.some(t=>t.id===p)?H`${g}${si(t,p)}`:H`
    ${g}
    ${ei(t,a)}
    <div class="dgrid">
      ${e.status&&s.states[e.status]?Le("Stare",n&&Ae.has(n)?"Online":Bt(n??"offline"),`uptime ${je(s,De(a,/_uptime$/))}`,Te(n)):De(a,/_uptime$/)?Le("Uptime",je(s,De(a,/_uptime$/))):V}
      ${void 0!==Ee(s,e.cpu)?Le("CPU",`${Re(Ee(s,e.cpu))}%`):V}
      ${void 0!==Ee(s,De(a,/_memory_utilization$/))?Le("RAM",`${Re(Ee(s,De(a,/_memory_utilization$/)))}%`):V}
      ${void 0!==d?Le("Temp CPU",`${Re(d)} °C`,"",d>=85?"warn":""):V}
      ${void 0!==Ee(s,e.clients)?Le("Clienți",Re(Ee(s,e.clients))):V}
    </div>
    <div class="dcols">
    ${o.length?H`<div class="dsec">${de("mdi:web","Latență WAN","live","")}
          ${o.map(t=>Fe(We(s,t,/\s*WAN latency$/i),`${Re(Ee(s,t))} ms`))}</div>`:V}
    ${r.length?H`<div class="dsec">${de("mdi:ethernet","Porturi","live","")}
          ${r.map(t=>{const e=t.match(/_port_(\d+)_/)[1],i=Ee(s,t);return Fe(`Port ${e}`,i?i>=1e3?`${Re(i/1e3,i%1e3?1:0)} Gbps`:`${Re(i)} Mbps`:H`<span class="muted">neconectat</span>`)})}</div>`:V}
    ${l.length?H`<div class="dsec">${de("mdi:wifi","Rețele WiFi","live","")}
          ${l.map(t=>Fe(t.name,t.on?void 0===t.clients?H`<span class="muted">indisponibil</span>`:`${Re(t.clients)} ${1===t.clients?"client":"clienți"}`:H`<span class="muted">oprită</span>`))}</div>`:V}
    </div>
    ${h?Ye(t,h,e,!0):V}
  `}function ni(t,e){return Me=e.config.devices??{},"internet"===t?function(t){const e=t.hass,i=t.model.wan,s=t.config.internet??{},a=Be(e,t.config),n=Pe(e,s.status)?.state,r=a.map(t=>Ee(e,t)).filter(t=>void 0!==t),o=a.flatMap(e=>t.history[e]??[]),l=o.length?o.reduce((t,e)=>t+e,0)/o.length:void 0,c=t.model.report?.checks.find(t=>"internet"===t.id),d=t=>{const i=t.match(/_([a-z0-9]+)_wan_latency$/);return i?i[1].charAt(0).toUpperCase()+i[1].slice(1):We(e,t,/\s*WAN latency$/i)};return H`
    <div class="dgrid">
      ${a.map(t=>{const i=Ee(e,t);return Le(d(t),void 0===i?"—":`${Re(i)} ms`,"acum",void 0===i?"crit":i>100?"warn":"ok")})}
      ${Le("Medie 24h",void 0===l?"—":`${Re(l)} ms`,o.length?`min ${Re(Math.min(...o))} · max ${Re(Math.max(...o))}`:"")}
    </div>
    ${Ge(a,t.history)}
    <div class="legend">
      ${a.map((t,e)=>H`<span><i style="background:${Ie[e%Ie.length]}"></i>${d(t)}</span>`)}
      <span class="muted">ultimele 24h</span>
    </div>
    ${i?Ye(t,i,t.config.internet):V}
    ${de("mdi:lan-connect","Legătura","","")}
    ${Fe("Stare WAN",i?qe("offline"===i.status?"crit":"degradat"===i.status?"warn":"ok","online"===i.status?"conectat":i.status??"?"):qe(Te(n),n&&Ae.has(n)?"conectat":Bt(n??"offline")))}
    ${i?.isp?Fe("Furnizor",`${i.isp}${i.type?` · ${i.type}`:""}`):V}
    ${i?.ip?Fe("IP public",i.ip):V}
    ${i?.uptime_s?Fe("Conectat neîntrerupt",Ve(i.uptime_s)):V}
    ${c?Fe(`Verificarea de dimineață · ${c.title}`,qe(c.status,`${c.value??c.status}`)):V}
    ${(t.model.report?.checks??[]).filter(t=>t.id.startsWith("wan_")).map(t=>Fe(`Verificarea de dimineață · ${t.title}`,qe(t.status,`${t.value}`)))}
    ${0===r.length?H`<div class="muted">Senzorii de latență nu răspund: internetul pare căzut.</div>`:V}
    <div class="muted">${i?`Date de la gateway (homelab-wan), actualizate ${Je(i.ts??(new Date).toISOString())}. `:""}Doar date despre legătura la internet.${t.config.gateway&&!1!==t.config.gateway.show?` Detaliile routerului sunt la ${t.config.gateway.name??"router"}.`:""}</div>
  `}(e):"proxmox"===t?Qe(e):"gateway"===t?ai({...e,view:t,title:e.title||"UCG Ultra"},e.config.gateway??{},!1):ai({...e,view:t,title:e.title||"Gateway"},e.config.remote??{},!0)}let ri=class extends ct{constructor(){super(...arguments),this.light=!1,this.tab="live",this.config={type:""},this.view="",this.expanded="",this.pressed=new Set,this.hist={},this.histFor="",this.sent={},this.requested=new Set,this.onKey=t=>{"Escape"===t.key&&this.close()},this.cleanAskedAt=0}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this.onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this.onKey)}close(){this.dispatchEvent(new CustomEvent("closed"))}updated(){const t=this.view;"internet"!==t&&"remote"!==t&&"gateway"!==t||this.histFor===t||(this.histFor=t,this.loadHistory(function(t,e){return[...Be(t,e),...He(t,e.internet),...He(t,e.remote),...He(t,e.gateway)]}(this.hass,this.config)))}async loadHistory(t){try{const e=await this.hass.callWS({type:"history/history_during_period",start_time:new Date(Date.now()-864e5).toISOString(),entity_ids:t,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),i={};for(const s of t){const t=(e[s]??[]).map(t=>parseFloat(t.s)).filter(t=>!isNaN(t)),a=96;i[s]=t.length<=a?t:Array.from({length:a},(e,i)=>{const s=t.slice(Math.floor(i*t.length/a),Math.floor((i+1)*t.length/a));return s.reduce((t,e)=>t+e,0)/s.length})}this.hist=i}catch(t){console.debug("homelab-stats-dialog: history failed",t)}}async press(t,e){this.pressed=new Set([...this.pressed,t]);try{if(await this.hass.callService(e,"button"===e?"press":"light"===e||"switch"===e?"toggle":"install",{entity_id:t}),"light"===e||"switch"===e){const e=new Set(this.pressed);return e.delete(t),void(this.pressed=e)}}catch(e){console.error("homelab-stats-dialog: press failed",e);const i=new Set(this.pressed);i.delete(t),this.pressed=i}window.setTimeout(()=>{const e=new Set(this.pressed);e.delete(t),this.pressed=e},12e4)}renderDetail(t){const e=this.model;return H`
      <div class="backdrop" @click=${this.close}></div>
      <div class="dlg sev-${e.tiles.find(e=>e.key===t)?.status??"ok"}" role="dialog" aria-modal="true" aria-label=${ye[t]}>
        <div class="head">
          <ha-icon icon=${_e[t]} style="color:var(--st)"></ha-icon>
          <div class="grow">
            <span class="t">${e.tiles.find(e=>e.key===t)?.label??ye[t]}</span>
            <span class="sub">${function(t,e){if("proxmox"===t){const t=e.model.report?.updates.find(t=>"host"===t.id),i=e.config.proxmox??{},s=je(e.hass,De(Oe(e.hass,i.cpu),/_uptime$/));return[t?.installed?`PVE ${t.installed}`:"","—"!==s?`uptime ${s}`:"",t?.note??""].filter(Boolean).join(" · ")}if("gateway"===t||"remote"===t){const i="gateway"===t?e.config.gateway??{}:e.config.remote??{},s=e.hass.states[i.status??""]?.state,a=je(e.hass,De(Oe(e.hass,i.clients??i.cpu),/_uptime$/));return[i.status&&e.hass.states[i.status]?s&&Ae.has(s)?"online":Bt(s??"offline"):"","—"!==a?`uptime ${a}`:""].filter(Boolean).join(" · ")||(e.model.tiles.find(e=>e.key===t)?.sub??"")}return e.model.tiles.find(e=>e.key===t)?.sub??""}(t,{hass:this.hass,config:this.config,model:e})}</span>
          </div>
          <button class="icon-btn" aria-label="Închide" @click=${this.close}><ha-icon icon="mdi:close"></ha-icon></button>
        </div>
        <div class="body detail">
          ${ni(t,{hass:this.hass,config:this.config,model:e,history:this.hist,expanded:this.expanded,requested:this.requested,pressed:this.pressed,onExpand:t=>{this.expanded=t,this.requestUpdate()},onRequest:(t,e)=>{this.doRequest(t,e)},onPress:(t,e)=>{this.press(t,e)}})}
          <button class="to-general" @click=${t=>{t.stopPropagation(),this.view="",this.tab=e.pending.length?"actions":"problems"}}>
            <ha-icon icon="mdi:clipboard-text-outline"></ha-icon>Raport, acțiuni, istoric<ha-icon icon="mdi:chevron-right"></ha-icon>
          </button>
        </div>
      </div>
    `}async doRequest(t,e){const i=`${t}:${e}`;this.requested=new Set([...this.requested,i]);try{await Zt(this.hass,t,e)}catch(t){console.error("homelab-stats-dialog: request failed",t);const e=new Set(this.requested);e.delete(i),this.requested=e}}render(){const t=this.model;if(!t)return V;if(this.view)return this.renderDetail(this.view);const e=[];t.nCrit&&e.push(`${t.nCrit} ${1===t.nCrit?"eroare":"erori"}`),t.nWarn&&e.push(`${t.nWarn} ${1===t.nWarn?"atenționare":"atenționări"}`),t.pending.length&&e.push(`${t.pending.length} de aprobat`);const i=[["live","Live",0],["problems","Probleme și raport",t.problems.length],...t.hasActions||t.agy?[["actions","Acțiuni",t.pending.length]]:[],["history","Istoric",0]];return H`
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
          ${i.map(([t,e,i])=>H`<button role="tab" aria-selected=${String(this.tab===t)} class=${this.tab===t?"on":""} @click=${()=>this.tab=t}>
              ${e}${i?H`<span class="n">${i}</span>`:V}
            </button>`)}
        </div>
        <div class="body">${"live"===this.tab?this.live(t):"problems"===this.tab?this.problems(t):"actions"===this.tab?this.actions(t):this.history(t)}</div>
      </div>
    `}live(t){const e=t.problems.filter(t=>"live"===t.source),i=t.guests.filter(t=>t.on).length;return H`
      <div class="tiles">${t.tiles.map(t=>ae(t))}</div>
      ${e.length?H`<div class="probs">${e.map(t=>ne(t))}</div>`:V}
      <div class="cols">
        <div class="span">
          ${de("mdi:server","Guest-uri Proxmox","live",t.guests.length?`${i}/${t.guests.length} pornite`:"",i===t.guests.length?"ok":"warn")}
          ${t.guests.length?H`<div class="chips wide">${t.guests.map(t=>oe(t,!0))}</div>`:H`<div class="empty">Nu găsesc guest-uri din integrarea Proxmox VE.</div>`}
        </div>
        <div class="span">
          ${de("mdi:access-point-network","Rețea UniFi","live",t.unifi.length?`${t.unifi.length} dispozitive și rețele`:"")}
          ${t.unifi.length?H`<div class="chips wide">${t.unifi.map(t=>le(t,!0))}</div>`:H`<div class="empty">Nu găsesc senzori de clienți din integrarea UniFi.</div>`}
        </div>
      </div>
    `}problems(t){const e=t.report,i=t.problems.filter(t=>"live"===t.source),s=i.length?`Separat, acum: ${i.map(t=>`${t.title} ${t.value??""}`.trim()).join(", ")}`:"";return H`
      ${e?function(t,e,i){const s="ok"===t.sev?"mdi:check-decagram":"crit"===t.sev?"mdi:alert-octagon":"mdi:alert";return H`<div class="verdict ${t.sev}">
    <ha-icon icon=${s}></ha-icon>
    <div class="v-txt">
      <b>${t.name}: ${t.short}</b>
      <span>${t.text} · ${e}</span>
      ${i?H`<span class="v-live">${i}</span>`:V}
    </div>
  </div>`}(we(e),t.reportWhen.text,s):V}
      ${t.problems.length?H`<div class="probs">${t.problems.map(t=>ne(t))}</div>`:e?V:H`<div class="empty">Nicio problemă acum.</div>`}
      ${e?H`<div class="cols">
            ${Et.map(t=>{const i=function(t,e){return function(t){const e=t.filter(t=>t.id.startsWith("smart_"));return e.length<2||e.some(t=>"ok"!==t.status)?t:[...t.filter(t=>!t.id.startsWith("smart_")),{id:"smart_all",title:"SMART",status:"ok",value:`${e.length} discuri`,detail:e.map(t=>t.id.replace("smart_","")).join(", ")}]}(e.filter(e=>t.match(e))).sort((t,e)=>Nt[e.status]-Nt[t.status])}(t,e.checks);if(!i.length)return V;const s=i.filter(t=>"ok"!==t.status).length;return H`<div>
                ${de(t.icon,t.title,"08:00",s?`${s} ${1===s?"problemă":"probleme"}`:`${i.length}/${i.length} ok`,Ot(i))}
                <div class="chips">${i.map(t=>ce(t))}</div>
              </div>`})}
          </div>`:V}
    `}async decide(t,e,i){i.stopPropagation(),this.sent={...this.sent,[t]:e};try{await It(this.hass,t,e)}catch(e){console.error("homelab-stats-dialog: decision failed",e);const{[t]:i,...s}=this.sent;this.sent=s}}async request(t,e,i){i.stopPropagation();const s=`${t}:${e}`;this.requested=new Set([...this.requested,s]);try{await Zt(this.hass,t,e)}catch(t){console.error("homelab-stats-dialog: request failed",t);const e=new Set(this.requested);e.delete(s),this.requested=e}}updates(t){const e=t.report?.updates??[];if(!e.length&&!t.firmware.length)return V;const i=new Set(t.pending.map(t=>`${t.action}:${t.arg??""}`)),s=e.find(t=>"host"===t.id),a=[...e].sort((t,e)=>Number(ft(e))-Number(ft(t)));return H`<div>
      ${de("mdi:update","Update-uri","",xe(e,t.firmware.length),e.some(ft)||t.firmware.length?"warn":"ok")}
      <div class="urows">
        ${t.firmware.map(t=>$e(t,this.pressed.has(t.entity),(t,e)=>{e.stopPropagation(),this.press(t,"update")}))}
        ${a.map(t=>{const e=`${"host"===t.id?"update_host":"update_ct"}:${"host"===t.id?"":t.id}`;return be(t,this.requested.has(e),i.has(e),(t,e,i)=>this.request(t,e,i),i.has(`rollback_ct:${t.id}`)?"pending":this.requested.has(`rollback_ct:${t.id}`)?"requested":"idle")})}
      </div>
      ${s?.reboot_needed?H`<div class="reboot">
            <span>Proxmox are un kernel nou instalat și trebuie repornit. Restart-ul oprește HA, Frigate și restul câteva minute.</span>
            ${i.has("reboot_host:")?H`<span class="muted">de aprobat</span>`:this.requested.has("reboot_host:")?H`<span class="muted">cerut…</span>`:H`<button class="btn sm warnb" @click=${t=>this.request("reboot_host","",t)}>
                  <ha-icon icon="mdi:restart"></ha-icon>Repornește Proxmox
                </button>`}
          </div>`:V}
      <div class="muted" style="margin-top:6px">
        Fiecare update cere aprobare. Înainte de update se face un snapshot al containerului (cel mult 2 păstrate); la Frigate se salvează config-ul și baza de date, iar dacă noua versiune nu pornește revine singur. Dacă ceva nu merge, apasă „Revino” pe rândul lui (apare 2 zile după update, cere aprobare).
      </div>
    </div>`}cleanCtl(t){const e=t.history.find(t=>"cleanup"===t.action&&t.ok&&!t.ignored_by),i=e?Date.parse(e.ts):0,s=t=>{this.cleanAskedAt=Date.now(),this.request("cleanup","all",t)};return t.pending.some(t=>"cleanup"===t.action)?{state:"pending",onRequest:s,last:e}:this.cleanAskedAt>i&&Date.now()-this.cleanAskedAt<12e4?{state:"requested",onRequest:s,last:e}:e&&Date.now()-i<36e5?{state:"done",onRequest:s,last:e}:{state:"idle",onRequest:s,last:e}}actions(t){const e=t.agy,i=this.cleanCtl(t);return H`
      ${de("mdi:wrench-clock","De aprobat","",t.pending.length?`${t.pending.length}`:"nimic",t.pending.length?"warn":"ok")}
      ${t.pending.length?H`<div class="pends">${t.pending.map(t=>me(t,this.sent[t.id],(t,e,i)=>this.decide(t,e,i),!0))}</div>`:H`<div class="empty">Nicio acțiune nu așteaptă aprobarea ta.</div>`}
      ${this.updates(t)}
      ${e?H`<div>
            ${de("mdi:robot-outline","Ultima analiză agy","",Yt(e.ts),"ok"===e.status?"":"warn")}
            ${oi(e,t)?H`<div class="muted">Făcută înaintea ultimei verificări (${t.reportWhen.text}); poate fi depășită.</div>`:V}
            <div class=${oi(e,t)?"agy old":""}>${function(t,e){const i=e?.last&&t.ts&&Date.parse(e.last.ts)>Date.parse(t.ts)?e.last:void 0;return H`<div class="agy ${"ok"!==t.status?"err":""}">
    <div class="agy-sum">${t.summary??"—"}</div>
    ${t.findings?.length?H`<div class="agy-finds">
          ${t.findings.map(t=>H`<div class="agy-find">
              ${i&&ve(t.problem)?H`<span class="pill ok">rezolvat</span>`:H`<span class="pill ${t.normal?"ok":"warn"}">${t.normal?"normal":"de verificat"}</span>`}
              <span><b>${t.problem}</b> — ${t.cause}</span>
              ${e&&!t.normal&&ve(t.problem)?H`<span class="agy-act">${ge(i?{...e,state:"done",last:i}:e)}</span>`:V}
            </div>`)}
        </div>`:V}
    <div class="agy-meta">
      ${t.proposal?H`<span>Propunere: <b>${Xt(t.proposal.action)}${t.proposal.arg?` ${t.proposal.arg}`:""}</b></span>`:V}
      ${t.confidence?H`<span>${{high:"încredere mare",medium:"încredere medie",low:"încredere mică"}[t.confidence]??t.confidence}</span>`:V}
      ${t.runbook?H`<span>${t.runbook}</span>`:V}
    </div>
  </div>`}(e,t.allowed.some(t=>"cleanup"===t.action)?i:void 0)}</div>
          </div>`:V}
      ${t.allowed.some(t=>"cleanup"===t.action)?H`<div>
            ${de("mdi:broom","Întreținere")}
            <div class="maint">
              <span>Curățenie pe Proxmox și în containere: cache apt, jurnale, loguri vechi, kernel-uri vechi. Cere aprobare.</span>
              ${ge(i)}
            </div>
          </div>`:V}
      <div>
        ${de("mdi:history","Acțiuni executate","",t.history.length?`ultimele ${t.history.length}`:"")}
        ${t.history.length?H`<div class="hrows">${t.history.map(t=>function(t){const e=t.ignored_by?"ignorat":"auto"===t.approved_by?"automat":t.approved_by?`aprobat (${t.approved_by})`:"",i=t.ignored_by||t.ok?"ok":"crit";return H`<div class="hrow ${i}" title=${t.reason??""}>
    <span class="dot"></span>
    <span class="hrow-when">${Yt(t.ts)}</span>
    <span class="hrow-what">${Xt(t.action)}${t.target?` · ${t.target}`:t.arg?` · ${t.arg}`:""}</span>
    <span class="hrow-who">${[t.by,e].filter(Boolean).join(" → ")}</span>
    <span class="hrow-res">${t.result??""}</span>
  </div>`}(t))}</div>`:H`<div class="empty">Încă nicio acțiune.</div>`}
      </div>
      ${t.allowed.length?H`<div class="muted">
            Permise: ${t.allowed.map(t=>`${t.action}${t.arg&&"-"!==t.arg?` <${t.arg}>`:""} (${"safe"===t.policy?"automat":"cu aprobare"})`).join(" · ")}.
            Propunerile lui agy cer mereu aprobare.
          </div>`:V}
    `}history(t){const e=t.report?.history??[];return e.length?H`
      ${de("mdi:calendar-check-outline","Ultimele rapoarte zilnice","08:00",ue(e))}
      ${he(e)}
      ${he([...e].reverse(),!0)}
      <div class="muted">Rapoartele complete sunt pe Proxmox în /var/log/homelab-check (30 de zile).</div>
    `:H`<div class="empty">Istoricul apare după primele rapoarte zilnice.</div>`}};function oi(t,e){const i=t.ts?Date.parse(t.ts):NaN,s=e.report?.ts?Date.parse(e.report.ts):NaN;return!isNaN(i)&&!isNaN(s)&&i<s}ri.styles=[te,ee,r`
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
      .pends { display: flex; flex-direction: column; gap: 6px; }
      .reboot {
        display: flex; align-items: center; gap: 10px; justify-content: space-between; margin-top: 8px;
        padding: 8px 10px; border-radius: 11px; font-size: 12px;
        background: color-mix(in srgb, var(--hc-warn) 9%, transparent);
        border: 1px solid color-mix(in srgb, var(--hc-warn) 35%, transparent);
      }
      .detail .dgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 8px; }
      .dm { background: var(--hc-surface); border-radius: 11px; padding: 8px 10px; display: flex; flex-direction: column; gap: 1px; min-width: 0; }
      .dm-l { font-size: 11.5px; color: var(--hc-sub); }
      .dm-v { font-size: 17px; font-weight: 600; color: var(--hc-title); }
      .dm-v.ok { color: var(--hc-ok); } .dm-v.warn { color: var(--hc-warn); } .dm-v.crit { color: var(--hc-crit); }
      .dm-s { font-size: 11px; color: var(--hc-sub); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .drow { display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 12.5px; padding: 6px 2px; border-bottom: 1px solid var(--hc-line); }
      .drow > span:last-child { text-align: right; }
      .pill { font-size: 11px; font-weight: 600; padding: 2px 9px; border-radius: 999px; background: var(--hc-surface-hi); white-space: nowrap; }
      .pill.ok { color: var(--hc-ok); background: color-mix(in srgb, var(--hc-ok) 14%, transparent); }
      .pill.warn { color: var(--hc-warn); background: color-mix(in srgb, var(--hc-warn) 14%, transparent); }
      .pill.crit { color: var(--hc-crit); background: color-mix(in srgb, var(--hc-crit) 14%, transparent); }
      .fw { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; font-weight: 600; }
      .fw > span:first-child { margin-right: auto; }
      .dchart-wrap { position: relative; padding: 14px 0 16px; background: var(--hc-surface); border-radius: 11px; }
      .dchart { display: block; width: 100%; height: 80px; }
      .ax { position: absolute; font-size: 10.5px; color: var(--hc-sub); }
      .ax-top { top: 2px; left: 8px; } .ax-bot { bottom: 18px; left: 8px; }
      .ax-l { bottom: 2px; left: 8px; } .ax-r { bottom: 2px; right: 8px; }
      .legend { display: flex; gap: 12px; flex-wrap: wrap; font-size: 11.5px; color: var(--hc-sub); align-items: center; }
      .legend i { display: inline-block; width: 10px; height: 3px; border-radius: 2px; margin-right: 5px; vertical-align: middle; }
      .gtable { display: flex; flex-direction: column; }
      .gh, .gr { display: grid; grid-template-columns: 42px minmax(0, 1fr) 52px 52px 52px; gap: 6px; align-items: center; font-size: 12.5px; padding: 6px 2px; }
      .gh { color: var(--hc-sub); font-size: 11.5px; border-bottom: 1px solid var(--hc-line); }
      .gh .th { font: inherit; color: inherit; background: none; border: none; padding: 0; cursor: pointer; text-align: left; }
      .gh .th.on { color: var(--hc-accent); }
      .gr { border-bottom: 1px solid var(--hc-line); cursor: pointer; }
      .gr:hover, .gr.open { background: var(--hc-surface); }
      .gr.off { color: var(--hc-sub); }
      .gr .warn { color: var(--hc-warn); }
      .gid { color: var(--hc-sub); }
      .gname { display: flex; align-items: center; gap: 6px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .gname .dot { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--hc-ok); }
      .gname .dot.crit { background: var(--hc-crit); }
      .gk { font-size: 10.5px; color: var(--hc-sub); }
      .gx { padding: 4px 10px 10px 50px; background: var(--hc-surface); border-bottom: 1px solid var(--hc-line); }
      .gx-act { display: flex; gap: 10px; align-items: center; margin-top: 8px; }
      .dtabs { display: flex; gap: 6px; flex-wrap: wrap; }
      .dtab {
        font: inherit; font-size: 12.5px; font-weight: 600; color: var(--hc-sub); background: var(--hc-surface);
        border: 1px solid var(--hc-line); border-radius: 999px; padding: 5px 12px; cursor: pointer; display: flex; align-items: center; gap: 7px;
      }
      .dtab.on { color: var(--hc-accent); border-color: color-mix(in srgb, var(--hc-accent) 55%, transparent); background: color-mix(in srgb, var(--hc-accent) 12%, transparent); }
      .dtab .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--hc-ok); }
      .dtab .dot.warn { background: var(--hc-warn); } .dtab .dot.crit { background: var(--hc-crit); }
      .poe { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
      .pp { display: flex; justify-content: space-between; align-items: center; gap: 6px; background: var(--hc-surface); border-radius: 10px; padding: 6px 6px 6px 10px; font-size: 12.5px; }
      .pp.on b { color: var(--hc-ok); }
      .pp { cursor: pointer; }
      .pp:hover { outline: 1px solid var(--hc-line); }
      .pp-l { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-width: 0; }
      .pop-ov {
        position: absolute; inset: 0; z-index: 5; background: rgba(0, 0, 0, 0.45); border-radius: inherit;
        display: flex; align-items: center; justify-content: center; padding: 16px;
      }
      .pop {
        width: min(360px, 100%); background: var(--ha-card-background, var(--card-background-color, #16202c)); border: 1px solid var(--hc-line); border-radius: 16px;
        padding: 14px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
      }
      .pop-h { display: flex; justify-content: space-between; align-items: flex-start; }
      .pop-h b { display: block; font-size: 15px; }
      .pop-r { display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 13px; padding: 6px 0; border-top: 1px solid var(--hc-line); }
      .pop-r small { display: block; font-size: 11.5px; color: var(--hc-sub); }
      .icon-btn.sm { width: 28px; height: 28px; --mdc-icon-size: 17px; }
      .dcols { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px 18px; }
      @container hs-dialog (min-width: 700px) { .dcols { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      .dsec { display: flex; flex-direction: column; min-width: 0; }
      .dbars { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px 14px; }
      .dbar-h { display: flex; justify-content: space-between; font-size: 12px; }
      .to-general {
        font: inherit; font-size: 12.5px; font-weight: 600; color: var(--hc-accent); background: none; border: none;
        display: flex; align-items: center; gap: 6px; padding: 8px 2px 0; cursor: pointer; align-self: flex-end;
      }
      @media (max-width: 640px) {
        .gh, .gr { grid-template-columns: 34px minmax(0, 1fr) 44px 44px 44px; }
        .gx { padding-left: 12px; }
      }
      @media (max-width: 640px) {
        .hrow { grid-template-columns: 8px 64px minmax(0, 1fr) minmax(0, 0.8fr); }
        .hrow-res { display: none; }
      }
    `],t([mt({attribute:!1})],ri.prototype,"hass",void 0),t([mt({attribute:!1})],ri.prototype,"model",void 0),t([mt({reflect:!0,type:Boolean})],ri.prototype,"light",void 0),t([gt()],ri.prototype,"tab",void 0),t([mt({attribute:!1})],ri.prototype,"config",void 0),t([gt()],ri.prototype,"view",void 0),t([gt()],ri.prototype,"expanded",void 0),t([gt()],ri.prototype,"pressed",void 0),t([gt()],ri.prototype,"hist",void 0),t([gt()],ri.prototype,"sent",void 0),t([gt()],ri.prototype,"requested",void 0),t([gt()],ri.prototype,"cleanAskedAt",void 0),ri=t([pt("homelab-stats-dialog")],ri);const li=new WeakMap;function ci(t,e){if(!t)return function(t){const e=(t,e)=>({...t,...e,show:!0,auto:[]});return{...t,internet:e(kt,t.internet),proxmox:e(At,t.proxmox),gateway:e(St,t.gateway),remote:e(zt,t.remote)}}(e);const i=t.entities??t.states,s=li.get(i);if(s&&s.cfg===e)return s.out;const a=function(t,e){const i=t.entities??{},s=t.devices??{},a=e=>!!e&&!!t.states[e],n=t=>Object.keys(i).filter(e=>i[e].device_id===t&&!i[e].hidden&&a(e)),r=(t,e)=>t.find(t=>e.test(t)),o=t=>s[t]?.name_by_user??s[t]?.name??"",l=Object.keys(s).filter(t=>(s[t].identifiers??[]).some(([t,e])=>"proxmoxve"===t&&/_node_/.test(e))),c=l.length?n(l[0]):[],d={cpu:r(c,/^sensor\..+_cpu_usage$/),memory:r(c,/^sensor\..+_memory_usage_percentage$/),status:r(c,/^binary_sensor\..+_status$/)},p=(t,e)=>/\b(UCG|UDM|UDR|UXG|USG|UDW|UCK|Dream|Gateway|Cloud Gateway)\b/i.test(`${s[t]?.model??""} ${s[t]?.name??""}`)||e.some(t=>/_wan_latency$/.test(t)),h=Object.keys(s).map(t=>({d:t,ents:n(t)})).filter(({d:t,ents:e})=>e.some(t=>"unifi"===i[t].platform)&&p(t,e)).map(({d:e,ents:i})=>{const s=r(i,/^sensor\..+_clients$/),a=s?parseFloat(t.states[s].state):NaN;return{d:e,ents:i,clients:s,n:isNaN(a)?-1:a}}).sort((t,e)=>e.n-t.n),u=t=>t?{name:o(t.d)||void 0,temp:r(t.ents,/_cpu_temperature$/)??r(t.ents,/^sensor\..+_temperature$/),cpu:r(t.ents,/^sensor\..+_cpu_utilization$/),clients:t.clients,status:r(t.ents,/^sensor\..+_state$/)}:{},m=h.length?h[0].ents.filter(t=>/_wan_latency$/.test(t)):[],g=Object.keys(i).filter(t=>"ping"===i[t].platform&&a(t)),f={latency:r(m,/cloudflare/)??m[0]??r(g,/^sensor\..+_round_trip_time_(average|avg)$/)??r(g,/^sensor\./),status:(h.length?r(h[0].ents,/^sensor\..+_state$/):void 0)??r(g,/^binary_sensor\./)},v=(t,e,i,s)=>{const n={},r=[];let o=!1;for(const s of new Set([...Object.keys(t),...Object.keys(i)])){if("name"===s)continue;const l=e?.[s],c=t[s],d=i[s];l?n[s]=l:"string"==typeof c&&a(c)?(n[s]=c,o=!0):d&&(n[s]=d,r.push(s))}const l=e?.name,c=i.name;("name"in t||c||l)&&(n.name=l??(o||!c?s:c));const d=e?.show,p=Object.entries(n).some(([t,e])=>"name"!==t&&"string"==typeof e&&a(e));return{...n,show:d??p,auto:r}},b=v(St,e.gateway,u(h[0]),St.name),$=h.filter(t=>t.clients!==b.clients),x=v(zt,e.remote,u($[0]),zt.name);x.auto.length&&!e.remote?.name&&x.name===zt.name&&(x.name="Site 2");!b.auto.length||e.gateway?.name||b.name||(b.name="Gateway");return{...e,internet:v(kt,e.internet,f),proxmox:v(At,e.proxmox,d),gateway:b,remote:x}}(t,e);return li.set(i,{cfg:e,out:a}),a}console.info("%c HOMELAB-STATS-CARD %c v1.9.2 ","color:#16243a;background:#4ecdc4;font-weight:700;border-radius:4px 0 0 4px;padding:2px 6px;","color:#4ecdc4;background:#16243a;font-weight:700;border-radius:0 4px 4px 0;padding:2px 6px;"),window.customCards=window.customCards||[],window.customCards.push({type:"homelab-stats-card",name:"Homelab Stats Card",description:"Compact homelab card: internet, Proxmox, UniFi gateways live, daily health-check report, details popup.",preview:!0,documentationURL:"https://github.com/phateks/homelab-stats"});const di=6e5;let pi=class extends ct{constructor(){super(...arguments),this.sparks={},this.sent={},this.requested=new Set,this.raf=0,this.sparkFetchedAt=0,this.deepLinkChecked=!1,this.checkDeepLink=()=>{if(!this.model||!this.isConnected)return;const t=new URL(window.location.href),e=t.searchParams.get("homelab")??(t.hash.startsWith("#homelab-")?t.hash.slice(9):null);if(!e)return;t.searchParams.delete("homelab"),t.hash.startsWith("#homelab-")&&(t.hash=""),window.history.replaceState(window.history.state,"",t.toString());const i=["live","problems","history","actions"].find(t=>t===e)??"actions";this.openDialog(i)},this.fwBusy=new Set}static async getConfigElement(){return await Promise.resolve().then(function(){return wi}),document.createElement("homelab-stats-card-editor")}static getStubConfig(){return{type:"custom:homelab-stats-card",entity:bt}}setConfig(t){if(!t)throw new Error("Invalid configuration");this.config={...t}}getCardSize(){return 4}getGridOptions(){return{columns:12,rows:6,min_columns:6,min_rows:3}}connectedCallback(){super.connectedCallback(),this.ro=new ResizeObserver(()=>this.scheduleLayout()),this.ro.observe(this),window.addEventListener("location-changed",this.checkDeepLink),this.sparkTimer=window.setInterval(()=>this.fetchSparks(!0),di)}disconnectedCallback(){super.disconnectedCallback(),this.ro?.disconnect(),window.removeEventListener("location-changed",this.checkDeepLink),this.sparkTimer&&clearInterval(this.sparkTimer),cancelAnimationFrame(this.raf)}get rc(){return ci(this.hass,this.config)}shouldUpdate(t){if(t.has("config")||t.has("sparks")||t.has("sent")||t.has("requested"))return!0;const e=t.get("hass");if(!e||!this.config)return!0;if(e.themes!==this.hass.themes)return!0;return new jt(this.hass,this.rc).watched().some(t=>e.states[t]!==this.hass.states[t])}willUpdate(){this.hass&&this.config&&(this.model=new jt(this.hass,this.rc).build());const t=new Set((this.model?.pending??[]).map(t=>t.id));Object.keys(this.sent).some(e=>!t.has(e))&&(this.sent=Object.fromEntries(Object.entries(this.sent).filter(([e])=>t.has(e))))}async installFirmware(t,e){e.stopPropagation(),this.fwBusy=new Set([...this.fwBusy,t]),this.requestUpdate();try{await this.hass.callService("update","install",{entity_id:t})}catch(e){console.error("homelab-stats-card: firmware install failed",e);const i=new Set(this.fwBusy);i.delete(t),this.fwBusy=i,this.requestUpdate()}}async request(t,e,i){i.stopPropagation();const s=`${t}:${e}`;this.requested=new Set([...this.requested,s]),window.setTimeout(()=>{const t=new Set(this.requested);t.delete(s),this.requested=t},6e4);try{await Zt(this.hass,t,e)}catch(t){console.error("homelab-stats-card: request failed",t);const e=new Set(this.requested);e.delete(s),this.requested=e}}async decide(t,e,i){i.stopPropagation(),this.sent={...this.sent,[t]:e};try{await It(this.hass,t,e)}catch(e){console.error("homelab-stats-card: decision failed",e);const{[t]:i,...s}=this.sent;this.sent=s}}updated(){const t=this.config?.theme??"auto",e="auto"===t?!1!==this.hass?.themes?.darkMode:"dark"===t;this.toggleAttribute("light",!e),this.dialog&&this.model&&(this.dialog.hass=this.hass,this.dialog.model=this.model,this.dialog.light=!e),this.fetchSparks(!1),this.scheduleLayout(),!this.deepLinkChecked&&this.model&&(this.deepLinkChecked=!0,setTimeout(this.checkDeepLink,300))}sparkIds(){return!1!==this.config.sparklines&&this.model?this.model.tiles.map(t=>t.spark).filter(t=>!!t&&!!this.hass.states[t]):[]}async fetchSparks(t){const e=this.sparkIds();if(e.length&&this.hass?.callWS&&(t||!(Date.now()-this.sparkFetchedAt<di))){this.sparkFetchedAt=Date.now();try{const t=new Date(Date.now()-864e5).toISOString(),i=await this.hass.callWS({type:"history/history_during_period",start_time:t,entity_ids:e,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),s={};for(const t of e){const e=(i[t]??[]).map(t=>parseFloat(t.s)).filter(t=>!isNaN(t));s[t]=ui(e,48)}this.sparks=s}catch(t){console.debug("homelab-stats-card: history fetch failed",t)}}}scheduleLayout(){cancelAnimationFrame(this.raf),this.raf=requestAnimationFrame(()=>this.layoutPass())}layoutPass(){const t=this.renderRoot,e=t.querySelector("ha-card"),i=t.querySelector(".fill");if(!e||!i)return;const s=[...i.children],a=i.querySelector(".blk.problems"),n=i.querySelector(".blk.pending"),r=[...i.querySelectorAll(".probs > .prob")],o=i.querySelector(".probs > .prob-more"),l=this.applyGridHeight();s.forEach(t=>t.hidden=!1);const c=s.filter(t=>t.classList.contains("grow"));c.forEach(t=>this.setGrow(t,6)),r.forEach(t=>t.hidden=!1),a?.classList.remove("compact-probs");for(const t of["nospark","nosub","mini"])this.removeAttribute(t);this.setMoreRow(o,[]),i.style.display="none",e.style.flex="none";const d=e.getBoundingClientRect().height,p=this.getBoundingClientRect().height;e.style.flex="",i.style.display="";const h=l||Math.abs(p-d)>2;if(this.toggleAttribute("sized",h),h){const t=()=>e.scrollHeight>e.clientHeight+1||i.scrollHeight>i.clientHeight+1,l=[];for(const t of[...s].reverse())t!==a&&t!==n&&l.push(()=>t.hidden=!0);l.push(()=>this.setAttribute("nospark","")),a&&l.push(()=>a.classList.add("compact-probs"));for(let t=r.length-1;t>=1;t--)l.push(()=>{r[t].hidden=!0,this.setMoreRow(o,r.slice(t))});l.push(()=>this.setAttribute("nosub","")),l.push(()=>this.setAttribute("mini","")),a&&l.push(()=>a.hidden=!0),n&&l.push(()=>n.hidden=!0);for(const e of l){if(!t())break;e()}for(const e of c){if(e.hidden||t())continue;const i=e.querySelectorAll(".chips > div:not(.grow-more)").length;let s=6;for(;s<i;){if(this.setGrow(e,s+1),t()){this.setGrow(e,s);break}s++}}}else{const t=Math.max(0,this.config.blocks??_t);let e=0;for(const i of s)i!==a&&i!==n&&(i.hidden=e>=(a?Math.max(0,t-1):t),i.hidden||e++);r.forEach((t,e)=>t.hidden=e>=6),this.setMoreRow(o,r.slice(6))}const u=s.filter(t=>t.hidden&&t!==a).length,m=a?.hidden?r.length:r.filter(t=>t.hidden).length,g=t.querySelector(".more-n");g&&(g.textContent=u+m?`+${u+m} în detalii`:"detalii")}applyGridHeight(){const t=hi(this.config.width);this.style.width=t??"",this.style.maxWidth=t?"100%":"",this.style.marginInline=t?"auto":"";const e=hi(this.config.height);if(e)return this.style.height!==e&&(this.style.height=e),!0;const i=getComputedStyle(this),s=parseFloat(i.getPropertyValue("--row-height")),a=this.config,n=a.grid_options?.rows??a.layout_options?.grid_rows;if(!(s>0||"number"==typeof n)||"auto"===n)return this.style.height="",!1;const r=Number(n??6)||6,o=s>0?s:56,l=parseFloat(i.getPropertyValue("--row-gap")),c=l>=0?l:8,d=Math.round(r*o+(r-1)*c);return this.style.height!==`${d}px`&&(this.style.height=`${d}px`),!0}setGrow(t,e){const i=[...t.querySelectorAll(".chips > div:not(.grow-more)")],s=i.length-e<=1?i.length:Math.max(0,e-1);i.forEach((t,e)=>t.hidden=e>=s);const a=t.querySelector(".grow-more");if(a){a.hidden=s>=i.length;const t=a.querySelector(".mn");t&&(t.textContent="+"+(i.length-s))}}setMoreRow(t,e){if(!t)return;t.hidden=0===e.length;const i=e.filter(t=>t.classList.contains("crit")).length,s=t.querySelector(".pm-txt");s&&(s.innerHTML=`+${e.length} ${1===e.length?"problemă":"probleme"}${i?` <b>(${i} ${1===i?"critică":"critice"})</b>`:""}`)}openDialog(t,e,i=""){if(e?.stopPropagation(),this.model){if(!this.dialog){const t=document.createElement("homelab-stats-dialog");t.addEventListener("closed",()=>{t.remove(),this.dialog=void 0}),this.dialog=t,document.body.appendChild(t)}this.dialog.hass=this.hass,this.dialog.model=this.model,this.dialog.config=this.rc,this.dialog.tab=t,this.dialog.view=i,this.dialog.light=this.hasAttribute("light")}}render(){const t=this.model;if(!this.config||!this.hass||!t)return V;const e=t.report;return H`
      <ha-card class="sev-${t.sev}" @click=${()=>this.openDialog("live")}>
        <div class="header">
          <div class="title-icon"><ha-icon icon="mdi:server-network"></ha-icon></div>
          <div class="title-col">
            <span class="title-text">${t.title}</span>
            <span class="title-sub ${!e&&this.hass.states[this.config.entity||bt]||e&&t.reportWhen.stale?"stale":""}"
              >${e?(()=>{const i=we(e);return H`${i.name}: <span class="vd ${i.sev}">${i.short}</span> · ${t.reportWhen.text}`})():this.hass.states[this.config.entity||bt]?"fără raport zilnic":"date live"}</span
            >
          </div>
          ${this.renderBadge(t)}
        </div>
        <div class="tiles">${t.tiles.map(t=>H`<div class="tile-hit" role="button" tabindex="0" aria-label=${`${t.label}: detalii`}
            @click=${e=>this.openDialog("live",e,t.key)}
            @keydown=${e=>{"Enter"!==e.key&&" "!==e.key||this.openDialog("live",e,t.key)}}
          >${ae(t,t.spark?this.sparks[t.spark]:void 0)}</div>`)}</div>
        <div class="fill">${this.renderBlocks(t)}</div>
        <div class="footer">
          <span>${t.guests.length?`${t.guests.filter(t=>t.on).length}/${t.guests.length} guest-uri pornite`:""}</span>
          <span class="more"><span class="more-n">detalii</span><ha-icon icon="mdi:chevron-right"></ha-icon></span>
        </div>
      </ha-card>
    `}renderBadge(t){const e=[];t.nCrit&&e.push(`${t.nCrit} ${1===t.nCrit?"eroare":"erori"}`),t.nWarn&&e.push(`${t.nWarn} ${1===t.nWarn?"atenționare":"atenționări"}`),t.pending.length&&e.push(`${t.pending.length} de aprobat`),e.length||e.push("Totul ok");const i=t.nCrit?"mdi:alert-octagon":t.nWarn?"mdi:alert":t.pending.length?"mdi:wrench-clock":"mdi:check-circle",s=t.pending.length?"actions":t.problems.length?"problems":"live";return H`<button class="badge" @click=${t=>this.openDialog(s,t)}>
      <ha-icon icon=${i}></ha-icon>${e.join(" · ")}
    </button>`}renderBlocks(t){const e=[],i=t.report;if(t.pending.length){const i=t.pending.slice(0,2);e.push(H`<div class="blk pending" data-k="pending" @click=${t=>this.openDialog("actions",t)}>
        <div class="pends">${i.map(t=>me(t,this.sent[t.id],(t,e,i)=>this.decide(t,e,i)))}</div>
        ${t.pending.length>i.length?H`<div class="muted">+${t.pending.length-i.length} în Acțiuni</div>`:V}
      </div>`)}t.problems.length&&e.push(this.problemsBlock(t.problems));const s=(i?.updates??[]).filter(ft);let a;if((i?.updates??[]).length||t.firmware.length){const e=new Set(t.pending.map(t=>`${t.action}:${t.arg??""}`)),n=s.length+t.firmware.length,r=t.firmware.slice(0,4);a=H`<div class="blk" data-k="updates">
        ${de("mdi:update","Update-uri","",xe(i?.updates??[],t.firmware.length),n?"warn":"ok")}
        ${n?H`<div class="urows">
              ${r.map(t=>$e(t,this.fwBusy.has(t.entity),(t,e)=>this.installFirmware(t,e)))}
              ${s.slice(0,Math.max(0,4-r.length)).map(t=>{const i=`${"host"===t.id?"update_host":"update_ct"}:${"host"===t.id?"":t.id}`;return be(t,this.requested.has(i),e.has(i),(t,e,i)=>this.request(t,e,i),e.has(`rollback_ct:${t.id}`)?"pending":this.requested.has(`rollback_ct:${t.id}`)?"requested":"idle")})}</div>
            ${n>4?H`<div class="muted">+${n-4} în Acțiuni</div>`:V}`:H`<div class="muted">Toate componentele sunt la zi.</div>`}
      </div>`}const n=s.length+t.firmware.length>0;if(a&&n&&e.push(a),t.guests.length){t.guests.slice(0,5);const i=t.guests.filter(t=>t.on).length;e.push(H`<div class="blk grow" data-k="guests">
        ${de("mdi:server","Guest-uri Proxmox","live",`${i}/${t.guests.length} pornite`,i===t.guests.length?"ok":"warn")}
        <div class="chips">${t.guests.map((t,e)=>H`<div class=${e<6?"":"xtra"}>${oe(t)}</div>`)}${this.moreChip()}</div>
      </div>`)}const r=t.unifi.filter(t=>t.id!==this.rc.gateway.clients&&t.id!==this.rc.remote.clients);if(r.length&&e.push(H`<div class="blk grow" data-k="unifi">
        ${de("mdi:access-point-network","Rețea UniFi","live","clienți")}
        <div class="chips">${r.map((t,e)=>H`<div class=${e<6?"":"xtra"}>${le(t)}</div>`)}${this.moreChip()}</div>
      </div>`),i){e.push(H`<div class="blk" data-k="report">
        ${(()=>{const e=we(i);return de("ok"===e.sev?"mdi:check-decagram":"mdi:clipboard-alert-outline",e.name,"",`${e.short} · ${t.reportWhen.text}`,e.sev)})()}
        <div class="chips">${o=i.checks,Et.map(t=>{const e=o.filter(e=>t.match(e));if(!e.length)return H``;const i=e.filter(t=>"ok"!==t.status).length;return re(t.title,i?`${i}`:`${e.length}/${e.length}`,Ot(e),`${t.title}: ${i?`${i} ${1===i?"problemă":"probleme"}`:"totul ok"}`)})}${this.backupChip(i.checks)}</div>
      </div>`),a&&!n&&e.push(a),i.checks.some(t=>t.id.startsWith("store_"))&&e.push(H`<div class="blk" data-k="storage">${de("mdi:harddisk","Stocare","08:00")}${function(t,e=3){const i=t.filter(t=>t.id.startsWith("store_")||"rootfs"===t.id).map(t=>({c:t,p:parseFloat(t.value)})).filter(t=>!isNaN(t.p)).sort((t,e)=>e.p-t.p).slice(0,e);return H`<div class="bars">
    ${i.map(({c:t,p:e})=>H`<div class="bar-row ${t.status}" title=${t.detail??""}>
        <span class="bar-name">${Mt(t)}</span>
        <span class="bar"><i style="width:${Math.min(100,e)}%" class=${"crit"===t.status?"hot":"warn"===t.status?"warm":""}></i></span>
        <span class="bar-val">${e.toFixed(0)}%</span>
      </div>`)}
  </div>`}(i.checks)}</div>`),i.history.length&&e.push(H`<div class="blk" data-k="history">
          ${de("mdi:calendar-check-outline","Ultimele rapoarte","",ue(i.history))}${he(i.history)}
        </div>`);const s=i.checks.filter(t=>t.id.startsWith("cam_")||t.id.startsWith("det_"));if(s.length){const t=Et[0];e.push(H`<div class="blk" data-k="cams">
          ${de("mdi:cctv","Camere Frigate","08:00")}
          <div class="chips">${s.filter(e=>t.match(e)).map(t=>ce(t))}</div>
        </div>`)}}var o;return e}moreChip(){return H`<div class="chip more grow-more"><span class="dot"></span><span class="chip-name mn"></span></div>`}backupChip(t){const e=t.find(t=>"vzdump"===t.id);return e?re("Backup",e.value,e.status):V}problemsBlock(t){return H`<div class="blk problems" data-k="problems" @click=${t=>this.openDialog("problems",t)}>
      <div class="probs">
        ${t.map(t=>t.view?H`<div class="prob-hit" @click=${e=>this.openDialog("problems",e,t.view)}>${ne(t)}</div>`:ne(t))}
        <div class="prob-more" hidden><span class="pm-txt"></span><span>vezi toate ›</span></div>
      </div>
    </div>`}};function hi(t){if(null!=t&&""!==t)return"number"==typeof t||/^\d+(\.\d+)?$/.test(String(t).trim())?`${Number(t)}px`:String(t).trim()}function ui(t,e){if(t.length<=e)return t;const i=[],s=t.length/e;for(let a=0;a<e;a++){const e=t.slice(Math.floor(a*s),Math.floor((a+1)*s));i.push(e.reduce((t,e)=>t+e,0)/e.length)}return i}var mi,gi;pi.styles=[te,ee,ie,se,r`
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
    `],t([mt({attribute:!1})],pi.prototype,"hass",void 0),t([gt()],pi.prototype,"config",void 0),t([gt()],pi.prototype,"sparks",void 0),t([gt()],pi.prototype,"sent",void 0),t([gt()],pi.prototype,"requested",void 0),pi=t([pt("homelab-stats-card")],pi),function(t){t.language="language",t.system="system",t.comma_decimal="comma_decimal",t.decimal_comma="decimal_comma",t.space_comma="space_comma",t.none="none"}(mi||(mi={})),function(t){t.language="language",t.system="system",t.am_pm="12",t.twenty_four="24"}(gi||(gi={}));const fi=(t,e="sensor")=>({name:t,selector:{entity:{domain:e}}}),vi=[{name:"entity",required:!0,selector:{entity:{domain:"sensor"}}},{type:"grid",name:"",schema:[{name:"actions_entity",selector:{entity:{domain:"sensor"}}},{name:"agy_entity",selector:{entity:{domain:"sensor"}}}]},{type:"grid",name:"",schema:[{name:"title",selector:{text:{}}},{name:"stale_hours",selector:{number:{min:1,max:168,mode:"box",unit_of_measurement:"h"}}},{name:"blocks",selector:{number:{min:0,max:8,mode:"box"}}},{name:"height",selector:{number:{min:120,max:2e3,step:10,mode:"box",unit_of_measurement:"px"}}},{name:"width",selector:{number:{min:200,max:3e3,step:10,mode:"box",unit_of_measurement:"px"}}},{name:"sparklines",selector:{boolean:{}}},{name:"theme",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Automat (tema HA)"},{value:"dark",label:"Întunecat"},{value:"light",label:"Luminos"}]}}}]},{name:"ignore",selector:{entity:{multiple:!0}}},{type:"expandable",name:"internet",title:"Internet",schema:[{name:"show",selector:{boolean:{}}},fi("latency"),fi("status")]},{type:"expandable",name:"proxmox",title:"Proxmox",schema:[{name:"show",selector:{boolean:{}}},fi("cpu"),fi("memory"),fi("status","binary_sensor")]},{type:"expandable",name:"gateway",title:"Router / gateway principal",schema:[{name:"show",selector:{boolean:{}}},{name:"name",selector:{text:{}}},fi("temp"),fi("cpu"),fi("clients"),fi("status")]},{type:"expandable",name:"remote",title:"Al doilea router / site (opțional)",schema:[{name:"show",selector:{boolean:{}}},{name:"name",selector:{text:{}}},fi("temp"),fi("cpu"),fi("clients"),fi("status")]}],bi={entity:"Senzor raport zilnic (homelab-check)",title:"Titlu",actions_entity:"Senzor acțiuni (runbook)",agy_entity:"Senzor analiză agy",stale_hours:"Raport vechi după",theme:"Temă",latency:"Latență WAN",status:"Stare",cpu:"CPU",memory:"RAM (%)",temp:"Temperatură",clients:"Clienți",name:"Nume afișat",blocks:"Blocuri în plus (masonry)",height:"Înălțime fixă (opțional)",ignore:"Ignoră (guest-uri / dispozitive UniFi)",width:"Lățime fixă (opțional)",sparklines:"Grafice 24h în dale",show:"Afișează dala (implicit: dacă are entități)"};let $i=class extends ct{setConfig(t){this.config=t}render(){if(!this.hass||!this.config)return V;const t=this.config,e={title:vt,actions_entity:$t,agy_entity:xt,blocks:_t,sparklines:yt,stale_hours:wt,theme:"auto",...t,...xi(ci(this.hass,t))};return H`<ha-form
      .hass=${this.hass}
      .data=${e}
      .schema=${vi}
      .computeLabel=${t=>bi[t.name]??t.name}
      @value-changed=${this.changed}
    ></ha-form>`}changed(t){const e={...t.detail.value};e.title===vt&&delete e.title,e.actions_entity!==$t&&e.actions_entity||delete e.actions_entity,e.agy_entity!==xt&&e.agy_entity||delete e.agy_entity,e.stale_hours===wt&&delete e.stale_hours,"auto"===e.theme&&delete e.theme,e.blocks===_t&&delete e.blocks,void 0!==e.height&&null!==e.height&&""!==e.height||delete e.height,void 0!==e.width&&null!==e.width&&""!==e.width||delete e.width,Array.isArray(e.ignore)&&!e.ignore.length&&delete e.ignore,e.sparklines===yt&&delete e.sparklines;const i=xi(ci(this.hass,{...e,internet:void 0,proxmox:void 0,gateway:void 0,remote:void 0}));for(const t of["internet","proxmox","gateway","remote"]){const s=i[t],a=e[t]??{},n={};for(const[t,e]of Object.entries(a))void 0!==e&&""!==e&&e!==s[t]&&(n[t]=e);Object.keys(n).length?e[t]=n:delete e[t]}!function(t,e,i,s){s=s||{},i=null==i?{}:i;var a=new Event(e,{bubbles:void 0===s.bubbles||s.bubbles,cancelable:Boolean(s.cancelable),composed:void 0===s.composed||s.composed});a.detail=i,t.dispatchEvent(a)}(this,"config-changed",{config:e})}};function xi(t){const e=t=>{const{auto:e,...i}=t;return i};return{internet:e(t.internet),proxmox:e(t.proxmox),gateway:e(t.gateway),remote:e(t.remote)}}t([mt({attribute:!1})],$i.prototype,"hass",void 0),t([gt()],$i.prototype,"config",void 0),$i=t([pt("homelab-stats-card-editor")],$i);var wi=Object.freeze({__proto__:null,get HomelabStatsCardEditor(){return $i}});export{pi as HomelabStatsCard};
