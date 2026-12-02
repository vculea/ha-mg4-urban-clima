const t=globalThis,e=t.ShadowRoot&&(void 0===t.ShadyCSS||t.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),i=new WeakMap;let r=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const s=this.t;if(e&&void 0===t){const e=void 0!==s&&1===s.length;e&&(t=i.get(s)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),e&&i.set(s,t))}return t}toString(){return this.cssText}};const n=e?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const s of t.cssRules)e+=s.cssText;return(t=>new r("string"==typeof t?t:t+"",void 0,s))(e)})(t):t,{is:a,defineProperty:o,getOwnPropertyDescriptor:l,getOwnPropertyNames:h,getOwnPropertySymbols:c,getPrototypeOf:d}=Object,u=globalThis,p=u.trustedTypes,_=p?p.emptyScript:"",m=u.reactiveElementPolyfillSupport,$=(t,e)=>t,g={toAttribute(t,e){switch(e){case Boolean:t=t?_:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let s=t;switch(e){case Boolean:s=null!==t;break;case Number:s=null===t?null:Number(t);break;case Object:case Array:try{s=JSON.parse(t)}catch(t){s=null}}return s}},f=(t,e)=>!a(t,e),y={attribute:!0,type:String,converter:g,reflect:!1,useDefault:!1,hasChanged:f};Symbol.metadata??=Symbol("metadata"),u.litPropertyMetadata??=new WeakMap;let v=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=y){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const s=Symbol(),i=this.getPropertyDescriptor(t,s,e);void 0!==i&&o(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){const{get:i,set:r}=l(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:i,set(e){const n=i?.call(this);r?.call(this,e),this.requestUpdate(t,n,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??y}static _$Ei(){if(this.hasOwnProperty($("elementProperties")))return;const t=d(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty($("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty($("properties"))){const t=this.properties,e=[...h(t),...c(t)];for(const s of e)this.createProperty(s,t[s])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const s=this._$Eu(t,e);void 0!==s&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const s=new Set(t.flat(1/0).reverse());for(const t of s)e.unshift(n(t))}else void 0!==t&&e.push(n(t));return e}static _$Eu(t,e){const s=e.attribute;return!1===s?void 0:"string"==typeof s?s:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((s,i)=>{if(e)s.adoptedStyleSheets=i.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const e of i){const i=document.createElement("style"),r=t.litNonce;void 0!==r&&i.setAttribute("nonce",r),i.textContent=e.cssText,s.appendChild(i)}})(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){const s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(void 0!==i&&!0===s.reflect){const r=(void 0!==s.converter?.toAttribute?s.converter:g).toAttribute(e,s.type);this._$Em=t,null==r?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(t,e){const s=this.constructor,i=s._$Eh.get(t);if(void 0!==i&&this._$Em!==i){const t=s.getPropertyOptions(i),r="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:g;this._$Em=i;const n=r.fromAttribute(e,t.type);this[i]=n??this._$Ej?.get(i)??n,this._$Em=null}}requestUpdate(t,e,s,i=!1,r){if(void 0!==t){const n=this.constructor;if(!1===i&&(r=this[t]),s??=n.getPropertyOptions(t),!((s.hasChanged??f)(r,e)||s.useDefault&&s.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,s))))return;this.C(t,e,s)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:r},n){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),!0!==r||void 0!==n)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),!0===i&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,s]of t){const{wrapped:t}=s,i=this[e];!0!==t||this._$AL.has(e)||void 0===i||this.C(e,void 0,s,i)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};v.elementStyles=[],v.shadowRootOptions={mode:"open"},v[$("elementProperties")]=new Map,v[$("finalized")]=new Map,m?.({ReactiveElement:v}),(u.reactiveElementVersions??=[]).push("2.1.2");const b=globalThis,A=t=>t,S=b.trustedTypes,E=S?S.createPolicy("lit-html",{createHTML:t=>t}):void 0,x="$lit$",w=`lit$${Math.random().toFixed(9).slice(2)}$`,C="?"+w,P=`<${C}>`,U=document,M=()=>U.createComment(""),T=t=>null===t||"object"!=typeof t&&"function"!=typeof t,N=Array.isArray,O="[ \t\n\f\r]",H=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,k=/-->/g,z=/>/g,R=RegExp(`>|${O}(?:([^\\s"'>=/]+)(${O}*=${O}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),D=/'/g,L=/"/g,j=/^(?:script|style|textarea|title)$/i,I=(t=>(e,...s)=>({_$litType$:t,strings:e,values:s}))(1),B=Symbol.for("lit-noChange"),W=Symbol.for("lit-nothing"),q=new WeakMap,V=U.createTreeWalker(U,129);function G(t,e){if(!N(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==E?E.createHTML(e):e}const F=(t,e)=>{const s=t.length-1,i=[];let r,n=2===e?"<svg>":3===e?"<math>":"",a=H;for(let e=0;e<s;e++){const s=t[e];let o,l,h=-1,c=0;for(;c<s.length&&(a.lastIndex=c,l=a.exec(s),null!==l);)c=a.lastIndex,a===H?"!--"===l[1]?a=k:void 0!==l[1]?a=z:void 0!==l[2]?(j.test(l[2])&&(r=RegExp("</"+l[2],"g")),a=R):void 0!==l[3]&&(a=R):a===R?">"===l[0]?(a=r??H,h=-1):void 0===l[1]?h=-2:(h=a.lastIndex-l[2].length,o=l[1],a=void 0===l[3]?R:'"'===l[3]?L:D):a===L||a===D?a=R:a===k||a===z?a=H:(a=R,r=void 0);const d=a===R&&t[e+1].startsWith("/>")?" ":"";n+=a===H?s+P:h>=0?(i.push(o),s.slice(0,h)+x+s.slice(h)+w+d):s+w+(-2===h?e:d)}return[G(t,n+(t[s]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),i]};class J{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let r=0,n=0;const a=t.length-1,o=this.parts,[l,h]=F(t,e);if(this.el=J.createElement(l,s),V.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(i=V.nextNode())&&o.length<a;){if(1===i.nodeType){if(i.hasAttributes())for(const t of i.getAttributeNames())if(t.endsWith(x)){const e=h[n++],s=i.getAttribute(t).split(w),a=/([.?@])?(.*)/.exec(e);o.push({type:1,index:r,name:a[2],strings:s,ctor:"."===a[1]?X:"?"===a[1]?tt:"@"===a[1]?et:Q}),i.removeAttribute(t)}else t.startsWith(w)&&(o.push({type:6,index:r}),i.removeAttribute(t));if(j.test(i.tagName)){const t=i.textContent.split(w),e=t.length-1;if(e>0){i.textContent=S?S.emptyScript:"";for(let s=0;s<e;s++)i.append(t[s],M()),V.nextNode(),o.push({type:2,index:++r});i.append(t[e],M())}}}else if(8===i.nodeType)if(i.data===C)o.push({type:2,index:r});else{let t=-1;for(;-1!==(t=i.data.indexOf(w,t+1));)o.push({type:7,index:r}),t+=w.length-1}r++}}static createElement(t,e){const s=U.createElement("template");return s.innerHTML=t,s}}function K(t,e,s=t,i){if(e===B)return e;let r=void 0!==i?s._$Co?.[i]:s._$Cl;const n=T(e)?void 0:e._$litDirective$;return r?.constructor!==n&&(r?._$AO?.(!1),void 0===n?r=void 0:(r=new n(t),r._$AT(t,s,i)),void 0!==i?(s._$Co??=[])[i]=r:s._$Cl=r),void 0!==r&&(e=K(t,r._$AS(t,e.values),r,i)),e}class Z{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??U).importNode(e,!0);V.currentNode=i;let r=V.nextNode(),n=0,a=0,o=s[0];for(;void 0!==o;){if(n===o.index){let e;2===o.type?e=new Y(r,r.nextSibling,this,t):1===o.type?e=new o.ctor(r,o.name,o.strings,this,t):6===o.type&&(e=new st(r,this,t)),this._$AV.push(e),o=s[++a]}n!==o?.index&&(r=V.nextNode(),n++)}return V.currentNode=U,i}p(t){let e=0;for(const s of this._$AV)void 0!==s&&(void 0!==s.strings?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}}class Y{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=W,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=K(this,t,e),T(t)?t===W||null==t||""===t?(this._$AH!==W&&this._$AR(),this._$AH=W):t!==this._$AH&&t!==B&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>N(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==W&&T(this._$AH)?this._$AA.nextSibling.data=t:this.T(U.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:s}=t,i="number"==typeof s?this._$AC(t):(void 0===s.el&&(s.el=J.createElement(G(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{const t=new Z(i,this),s=t.u(this.options);t.p(e),this.T(s),this._$AH=t}}_$AC(t){let e=q.get(t.strings);return void 0===e&&q.set(t.strings,e=new J(t)),e}k(t){N(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let s,i=0;for(const r of t)i===e.length?e.push(s=new Y(this.O(M()),this.O(M()),this,this.options)):s=e[i],s._$AI(r),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=A(t).nextSibling;A(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class Q{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,r){this.type=1,this._$AH=W,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=r,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=W}_$AI(t,e=this,s,i){const r=this.strings;let n=!1;if(void 0===r)t=K(this,t,e,0),n=!T(t)||t!==this._$AH&&t!==B,n&&(this._$AH=t);else{const i=t;let a,o;for(t=r[0],a=0;a<r.length-1;a++)o=K(this,i[s+a],e,a),o===B&&(o=this._$AH[a]),n||=!T(o)||o!==this._$AH[a],o===W?t=W:t!==W&&(t+=(o??"")+r[a+1]),this._$AH[a]=o}n&&!i&&this.j(t)}j(t){t===W?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class X extends Q{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===W?void 0:t}}class tt extends Q{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==W)}}class et extends Q{constructor(t,e,s,i,r){super(t,e,s,i,r),this.type=5}_$AI(t,e=this){if((t=K(this,t,e,0)??W)===B)return;const s=this._$AH,i=t===W&&s!==W||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,r=t!==W&&(s===W||i);i&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class st{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){K(this,t)}}const it=b.litHtmlPolyfillSupport;it?.(J,Y),(b.litHtmlVersions??=[]).push("3.3.3");const rt=globalThis;class nt extends v{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,s)=>{const i=s?.renderBefore??e;let r=i._$litPart$;if(void 0===r){const t=s?.renderBefore??null;i._$litPart$=r=new Y(e.insertBefore(M(),t),t,void 0,s??{})}return r._$AI(t),r})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return B}}nt._$litElement$=!0,nt.finalized=!0,rt.litElementHydrateSupport?.({LitElement:nt});const at=rt.litElementPolyfillSupport;at?.({LitElement:nt}),(rt.litElementVersions??=[]).push("4.2.2");const ot={card_name:"MG4 Urban Clima",card_description:"Schedule a one-off climate run for the MG4.",start:"Start at",temperature:"Temperature",arm:"Save",rearm:"Edit",cancel:"Cancel",state:{idle:"Not armed",armed:"Active",refreshing:"Refreshing car data",running:"Climate running"},result:{target_reached:"Target reached",already_at_target:"Already at target",time_limit:"Time limit reached",max_starts:"Start limit reached",cancelled:"Cancelled",missed:"Missed",interrupted:"Interrupted",manual_control:"Climate controlled elsewhere",unlocked:"Car unlocked",door_open:"Door open",low_battery:"Battery too low",unreliable_data:"Unreliable data",command_refused:"Command refused",command_unconfirmed:"Command not confirmed",error:"Error"},last_result:"Last result",scheduled_for:"Starts at",interior:"Inside",exterior:"Outside",starts:"Starts used",until:"Ends by",problem_missing:"Pick a start date and time.",problem_past:"The start must be in the future.",no_entity:"Pick the Session sensor of this integration.",not_found:"Entity not found: {entity}",editor_entity:"Session sensor",editor_title:"Title"},lt={en:ot,ro:{card_name:"MG4 Urban Clima",card_description:"Programează o singură pornire a climatizării MG4.",start:"Pornire la",temperature:"Temperatură",arm:"Salvează",rearm:"Editează",cancel:"Anulează",state:{idle:"Nearmat",armed:"Activă",refreshing:"Se actualizează datele mașinii",running:"Climatizare pornită"},result:{target_reached:"Țintă atinsă",already_at_target:"Deja la țintă",time_limit:"Limită de timp atinsă",max_starts:"Limită de porniri atinsă",cancelled:"Anulat",missed:"Ratat",interrupted:"Întrerupt",manual_control:"Climatizare controlată din altă parte",unlocked:"Mașină descuiată",door_open:"Ușă deschisă",low_battery:"Baterie prea scăzută",unreliable_data:"Date nefiabile",command_refused:"Comandă refuzată",command_unconfirmed:"Comandă neconfirmată",error:"Eroare"},last_result:"Ultimul rezultat",scheduled_for:"Pornește la",interior:"În interior",exterior:"În exterior",starts:"Porniri folosite",until:"Se încheie până la",problem_missing:"Alege data și ora de pornire.",problem_past:"Pornirea trebuie să fie în viitor.",no_entity:"Alege senzorul Sesiune al acestei integrări.",not_found:"Entitate negăsită: {entity}",editor_entity:"Senzor sesiune",editor_title:"Titlu"}};function ht(t){return lt[(t||"en").split("-")[0]]??ot}function ct(t){if(!t)return"";const e=new Date(t);if(Number.isNaN(e.getTime()))return"";const s=t=>String(t).padStart(2,"0");return`${e.getFullYear()}-${s(e.getMonth()+1)}-${s(e.getDate())}T${s(e.getHours())}:${s(e.getMinutes())}`}function dt(t){if(!t)return null;const e=new Date(t);return Number.isNaN(e.getTime())?null:e.toISOString()}const ut="mg4_urban_clima",pt="mg4-urban-clima-card";class _t extends nt{constructor(){super(...arguments),this._config={},this._start=null,this._temperature=null,this._error="",this._busy=!1}static getConfigElement(){return document.createElement(`${pt}-editor`)}static getStubConfig(t){return{entity:Object.keys(t.states).find(e=>e.startsWith("sensor.")&&"last_result"in(t.states[e].attributes??{})&&"max_starts"in t.states[e].attributes)??""}}setConfig(t){this._config={...t}}getCardSize(){return 4}get _t(){return ht(this.hass?.locale?.language??this.hass?.language)}render(){const t=this._t,e=this._config.entity;if(!e)return this._message(t.no_entity);const s=this.hass?.states[e];if(!s)return this._message((i=t.not_found,r={entity:e},i.replace(/\{(\w+)\}/g,(t,e)=>String(r[e]??""))));var i,r;const n=s.attributes,a=this._start??ct(n.start),o=this._temperature??n.target_temperature??21,l=s.state,h=function(t){return"idle"===t||"armed"===t}(l),c=null!==n.interior_temperature&&void 0!==n.interior_temperature,d=null!==n.exterior_temperature&&void 0!==n.exterior_temperature,u=this.hass?.locale?.language??this.hass?.language,p=t=>t?new Date(t).toLocaleString(u,{dateStyle:"short",timeStyle:"short"}):"";return I`<ha-card .header=${this._config.title??t.card_name}>
      <div class="content">
        ${c||d?I`<div class="temps">
              ${c?I`<span class="detail temp-item">
                    <ha-icon icon="mdi:car-seat" aria-hidden="true"></ha-icon>
                    <span>${t.interior}: ${n.interior_temperature} °C</span>
                  </span>`:W}
              ${d?I`<span class="detail temp-item">
                    <ha-icon icon="mdi:car" aria-hidden="true"></ha-icon>
                    <span>${t.exterior}: ${n.exterior_temperature} °C</span>
                  </span>`:W}
            </div>`:W}
        <div class="status status-${l}">${t.state[l]??l}</div>
        ${"armed"===l&&n.start?I`<div class="detail">
              ${t.scheduled_for} ${p(n.start)} · ${t.temperature}: ${n.target_temperature} °C
            </div>`:W}
        ${"running"===l?I`<div class="detail">
              ${t.starts}: ${n.starts??0}/${n.max_starts}
              ${n.deadline?I` · ${t.until} ${p(n.deadline)} · ${t.temperature}: ${n.target_temperature} °C`:W}
            </div>`:W}

        <div class="row">
          <label>
            <span>${t.start}</span>
            <input
              type="datetime-local"
              .value=${a}
              ?disabled=${!h||this._busy}
              @input=${t=>this._edit("start",t.target.value)}
            />
          </label>
          <label>
            <span>${t.temperature}</span>
            <input
              type="number"
              min=${n.min_temperature??17}
              max=${n.max_temperature??33}
              step=${n.temperature_step??1}
              .value=${String(o)}
              ?disabled=${!h||this._busy}
              @input=${t=>this._edit("temperature",t.target.value)}
            />
          </label>
        </div>

        ${this._error?I`<div class="error">${this._error}</div>`:W}

        <div class="buttons">
          ${h?I`<button class="primary" ?disabled=${this._busy} @click=${this._arm}>
                ${"armed"===l?t.rearm:t.arm}
              </button>`:W}
          ${function(t){return"idle"!==t}(l)?I`<button ?disabled=${this._busy} @click=${this._cancel}>${t.cancel}</button>`:W}
        </div>

        ${n.last_result?I`<div class="last">
              <div class="label">${t.last_result}</div>
              <div>
                <strong>${t.result[n.last_result]??n.last_result}</strong>
                ${n.last_result_at?I` · ${p(n.last_result_at)}`:W}
              </div>
              ${n.last_message?I`<div class="detail">${n.last_message}</div>`:W}
            </div>`:W}
      </div>
    </ha-card>`}_message(t){return I`<ha-card><div class="content">${t}</div></ha-card>`}_edit(t,e){this._error="","start"===t?this._start=e:this._temperature=""===e?null:Number(e)}async _arm(){const t=this._t,e=this.hass?.states[this._config.entity??""];if(!e||!this.hass)return;const s=e.attributes,i=this._start??ct(s.start),r=function(t,e){const s=dt(t);return null===s?"missing":new Date(s).getTime()<=e?"past":null}(i,Date.now());if(r)return void(this._error="missing"===r?t.problem_missing:t.problem_past);const n=function(t,e,s,i){const r=i>0?Math.round((t-e)/i)*i+e:t;return Math.min(s,Math.max(e,Number(r.toFixed(2))))}(this._temperature??s.target_temperature??21,s.min_temperature??17,s.max_temperature??33,s.temperature_step??1);await this._call("arm",{start:dt(i),temperature:n})}async _cancel(){await this._call("cancel",{})}async _call(t,e){if(this.hass){this._busy=!0,this._error="";try{await this.hass.callService(ut,t,e,{entity_id:this._config.entity}),this._start=null,this._temperature=null}catch(t){this._error=t?.message??String(t)}finally{this._busy=!1}}}}_t.properties={hass:{attribute:!1},_config:{state:!0},_start:{state:!0},_temperature:{state:!0},_error:{state:!0},_busy:{state:!0}},_t.styles=((t,...e)=>{const i=1===t.length?t[0]:e.reduce((e,s,i)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+t[i+1],t[0]);return new r(i,t,s)})`
    .content {
      padding: 0 16px 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .status {
      font-size: 1.2em;
      font-weight: 500;
    }
    .status-armed {
      color: var(--primary-color);
    }
    .status-refreshing {
      color: var(--warning-color, #ef6c00);
    }
    .status-running::before {
      content: '';
      display: inline-block;
      width: 0.55em;
      height: 0.55em;
      margin-right: 0.5em;
      border-radius: 50%;
      background: var(--success-color, #43a047);
      vertical-align: 0.05em;
      animation: running-pulse 1.5s ease-in-out infinite;
    }
    @keyframes running-pulse {
      50% {
        opacity: 0.45;
        transform: scale(0.75);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .status-running::before {
        animation: none;
      }
    }
    .detail,
    .label {
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .temps {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 16px;
    }
    .temp-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .temp-item ha-icon {
      width: 18px;
      height: 18px;
      --mdc-icon-size: 18px;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1 1 140px;
      color: var(--secondary-text-color);
      font-size: 0.85em;
    }
    input {
      font: inherit;
      padding: 8px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 4px;
    }
    .buttons {
      display: flex;
      gap: 8px;
    }
    button {
      font: inherit;
      padding: 8px 16px;
      border-radius: 4px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      cursor: pointer;
    }
    button.primary {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    button:disabled,
    input:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .error {
      color: var(--error-color);
    }
    .last {
      border-top: 1px solid var(--divider-color);
      padding-top: 12px;
    }
  `;class mt extends nt{constructor(){super(...arguments),this._config={}}setConfig(t){this._config=t}render(){const t=ht(this.hass?.locale?.language??this.hass?.language),e={entity:t.editor_entity,title:t.editor_title},s=[{name:"entity",required:!0,selector:{entity:{filter:{integration:ut,domain:"sensor"}}}},{name:"title",selector:{text:{}}}];return I`<ha-form
      .hass=${this.hass}
      .data=${this._config}
      .schema=${s}
      .computeLabel=${t=>e[t.name]??t.name}
      @value-changed=${this._changed}
    ></ha-form>`}_changed(t){t.stopPropagation(),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t.detail.value},bubbles:!0,composed:!0}))}}mt.properties={hass:{attribute:!1},_config:{state:!0}},customElements.get(pt)||customElements.define(pt,_t),customElements.get(`${pt}-editor`)||customElements.define(`${pt}-editor`,mt);const $t=ht("en"),gt=window.customCards??=[];gt.some(t=>t.type===pt)||gt.push({type:pt,name:$t.card_name,description:$t.card_description,preview:!1});
