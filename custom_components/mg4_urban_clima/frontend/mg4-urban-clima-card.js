const e=globalThis,t=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),i=new WeakMap;let r=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const s=this.t;if(t&&void 0===e){const t=void 0!==s&&1===s.length;t&&(e=i.get(s)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&i.set(s,e))}return e}toString(){return this.cssText}};const n=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const s of e.cssRules)t+=s.cssText;return(e=>new r("string"==typeof e?e:e+"",void 0,s))(t)})(e):e,{is:a,defineProperty:o,getOwnPropertyDescriptor:l,getOwnPropertyNames:d,getOwnPropertySymbols:c,getPrototypeOf:h}=Object,u=globalThis,p=u.trustedTypes,_=p?p.emptyScript:"",m=u.reactiveElementPolyfillSupport,y=(e,t)=>e,g={toAttribute(e,t){switch(t){case Boolean:e=e?_:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let s=e;switch(t){case Boolean:s=null!==e;break;case Number:s=null===e?null:Number(e);break;case Object:case Array:try{s=JSON.parse(e)}catch(e){s=null}}return s}},$=(e,t)=>!a(e,t),f={attribute:!0,type:String,converter:g,reflect:!1,useDefault:!1,hasChanged:$};Symbol.metadata??=Symbol("metadata"),u.litPropertyMetadata??=new WeakMap;let b=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=f){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const s=Symbol(),i=this.getPropertyDescriptor(e,s,t);void 0!==i&&o(this.prototype,e,i)}}static getPropertyDescriptor(e,t,s){const{get:i,set:r}=l(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:i,set(t){const n=i?.call(this);r?.call(this,t),this.requestUpdate(e,n,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??f}static _$Ei(){if(this.hasOwnProperty(y("elementProperties")))return;const e=h(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(y("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(y("properties"))){const e=this.properties,t=[...d(e),...c(e)];for(const s of t)this.createProperty(s,e[s])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,s]of t)this.elementProperties.set(e,s)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const s=this._$Eu(e,t);void 0!==s&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const s=new Set(e.flat(1/0).reverse());for(const e of s)t.unshift(n(e))}else void 0!==e&&t.push(n(e));return t}static _$Eu(e,t){const s=t.attribute;return!1===s?void 0:"string"==typeof s?s:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((s,i)=>{if(t)s.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const t of i){const i=document.createElement("style"),r=e.litNonce;void 0!==r&&i.setAttribute("nonce",r),i.textContent=t.cssText,s.appendChild(i)}})(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){const s=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,s);if(void 0!==i&&!0===s.reflect){const r=(void 0!==s.converter?.toAttribute?s.converter:g).toAttribute(t,s.type);this._$Em=e,null==r?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(e,t){const s=this.constructor,i=s._$Eh.get(e);if(void 0!==i&&this._$Em!==i){const e=s.getPropertyOptions(i),r="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:g;this._$Em=i;const n=r.fromAttribute(t,e.type);this[i]=n??this._$Ej?.get(i)??n,this._$Em=null}}requestUpdate(e,t,s,i=!1,r){if(void 0!==e){const n=this.constructor;if(!1===i&&(r=this[e]),s??=n.getPropertyOptions(e),!((s.hasChanged??$)(r,t)||s.useDefault&&s.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(n._$Eu(e,s))))return;this.C(e,t,s)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:i,wrapped:r},n){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,n??t??this[e]),!0!==r||void 0!==n)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),!0===i&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,s]of e){const{wrapped:e}=s,i=this[t];!0!==e||this._$AL.has(t)||void 0===i||this.C(t,void 0,s,i)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};b.elementStyles=[],b.shadowRootOptions={mode:"open"},b[y("elementProperties")]=new Map,b[y("finalized")]=new Map,m?.({ReactiveElement:b}),(u.reactiveElementVersions??=[]).push("2.1.2");const v=globalThis,x=e=>e,w=v.trustedTypes,A=w?w.createPolicy("lit-html",{createHTML:e=>e}):void 0,k="$lit$",E=`lit$${Math.random().toFixed(9).slice(2)}$`,S="?"+E,C=`<${S}>`,P=document,T=()=>P.createComment(""),z=e=>null===e||"object"!=typeof e&&"function"!=typeof e,U=Array.isArray,M="[ \t\n\f\r]",O=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,D=/-->/g,H=/>/g,N=RegExp(`>|${M}(?:([^\\s"'>=/]+)(${M}*=${M}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),R=/'/g,W=/"/g,j=/^(?:script|style|textarea|title)$/i,L=(e=>(t,...s)=>({_$litType$:e,strings:t,values:s}))(1),I=Symbol.for("lit-noChange"),B=Symbol.for("lit-nothing"),V=new WeakMap,q=P.createTreeWalker(P,129);function G(e,t){if(!U(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==A?A.createHTML(t):t}const F=(e,t)=>{const s=e.length-1,i=[];let r,n=2===t?"<svg>":3===t?"<math>":"",a=O;for(let t=0;t<s;t++){const s=e[t];let o,l,d=-1,c=0;for(;c<s.length&&(a.lastIndex=c,l=a.exec(s),null!==l);)c=a.lastIndex,a===O?"!--"===l[1]?a=D:void 0!==l[1]?a=H:void 0!==l[2]?(j.test(l[2])&&(r=RegExp("</"+l[2],"g")),a=N):void 0!==l[3]&&(a=N):a===N?">"===l[0]?(a=r??O,d=-1):void 0===l[1]?d=-2:(d=a.lastIndex-l[2].length,o=l[1],a=void 0===l[3]?N:'"'===l[3]?W:R):a===W||a===R?a=N:a===D||a===H?a=O:(a=N,r=void 0);const h=a===N&&e[t+1].startsWith("/>")?" ":"";n+=a===O?s+C:d>=0?(i.push(o),s.slice(0,d)+k+s.slice(d)+E+h):s+E+(-2===d?t:h)}return[G(e,n+(e[s]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),i]};class J{constructor({strings:e,_$litType$:t},s){let i;this.parts=[];let r=0,n=0;const a=e.length-1,o=this.parts,[l,d]=F(e,t);if(this.el=J.createElement(l,s),q.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(i=q.nextNode())&&o.length<a;){if(1===i.nodeType){if(i.hasAttributes())for(const e of i.getAttributeNames())if(e.endsWith(k)){const t=d[n++],s=i.getAttribute(e).split(E),a=/([.?@])?(.*)/.exec(t);o.push({type:1,index:r,name:a[2],strings:s,ctor:"."===a[1]?Y:"?"===a[1]?ee:"@"===a[1]?te:X}),i.removeAttribute(e)}else e.startsWith(E)&&(o.push({type:6,index:r}),i.removeAttribute(e));if(j.test(i.tagName)){const e=i.textContent.split(E),t=e.length-1;if(t>0){i.textContent=w?w.emptyScript:"";for(let s=0;s<t;s++)i.append(e[s],T()),q.nextNode(),o.push({type:2,index:++r});i.append(e[t],T())}}}else if(8===i.nodeType)if(i.data===S)o.push({type:2,index:r});else{let e=-1;for(;-1!==(e=i.data.indexOf(E,e+1));)o.push({type:7,index:r}),e+=E.length-1}r++}}static createElement(e,t){const s=P.createElement("template");return s.innerHTML=e,s}}function Z(e,t,s=e,i){if(t===I)return t;let r=void 0!==i?s._$Co?.[i]:s._$Cl;const n=z(t)?void 0:t._$litDirective$;return r?.constructor!==n&&(r?._$AO?.(!1),void 0===n?r=void 0:(r=new n(e),r._$AT(e,s,i)),void 0!==i?(s._$Co??=[])[i]=r:s._$Cl=r),void 0!==r&&(t=Z(e,r._$AS(e,t.values),r,i)),t}class K{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:s}=this._$AD,i=(e?.creationScope??P).importNode(t,!0);q.currentNode=i;let r=q.nextNode(),n=0,a=0,o=s[0];for(;void 0!==o;){if(n===o.index){let t;2===o.type?t=new Q(r,r.nextSibling,this,e):1===o.type?t=new o.ctor(r,o.name,o.strings,this,e):6===o.type&&(t=new se(r,this,e)),this._$AV.push(t),o=s[++a]}n!==o?.index&&(r=q.nextNode(),n++)}return q.currentNode=P,i}p(e){let t=0;for(const s of this._$AV)void 0!==s&&(void 0!==s.strings?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}}class Q{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,i){this.type=2,this._$AH=B,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Z(this,e,t),z(e)?e===B||null==e||""===e?(this._$AH!==B&&this._$AR(),this._$AH=B):e!==this._$AH&&e!==I&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>U(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==B&&z(this._$AH)?this._$AA.nextSibling.data=e:this.T(P.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:s}=e,i="number"==typeof s?this._$AC(e):(void 0===s.el&&(s.el=J.createElement(G(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(t);else{const e=new K(i,this),s=e.u(this.options);e.p(t),this.T(s),this._$AH=e}}_$AC(e){let t=V.get(e.strings);return void 0===t&&V.set(e.strings,t=new J(e)),t}k(e){U(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let s,i=0;for(const r of e)i===t.length?t.push(s=new Q(this.O(T()),this.O(T()),this,this.options)):s=t[i],s._$AI(r),i++;i<t.length&&(this._$AR(s&&s._$AB.nextSibling,i),t.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=x(e).nextSibling;x(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}}class X{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,i,r){this.type=1,this._$AH=B,this._$AN=void 0,this.element=e,this.name=t,this._$AM=i,this.options=r,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=B}_$AI(e,t=this,s,i){const r=this.strings;let n=!1;if(void 0===r)e=Z(this,e,t,0),n=!z(e)||e!==this._$AH&&e!==I,n&&(this._$AH=e);else{const i=e;let a,o;for(e=r[0],a=0;a<r.length-1;a++)o=Z(this,i[s+a],t,a),o===I&&(o=this._$AH[a]),n||=!z(o)||o!==this._$AH[a],o===B?e=B:e!==B&&(e+=(o??"")+r[a+1]),this._$AH[a]=o}n&&!i&&this.j(e)}j(e){e===B?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class Y extends X{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===B?void 0:e}}class ee extends X{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==B)}}class te extends X{constructor(e,t,s,i,r){super(e,t,s,i,r),this.type=5}_$AI(e,t=this){if((e=Z(this,e,t,0)??B)===I)return;const s=this._$AH,i=e===B&&s!==B||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,r=e!==B&&(s===B||i);i&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class se{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){Z(this,e)}}const ie=v.litHtmlPolyfillSupport;ie?.(J,Q),(v.litHtmlVersions??=[]).push("3.3.3");const re=globalThis;let ne=class extends b{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,s)=>{const i=s?.renderBefore??t;let r=i._$litPart$;if(void 0===r){const e=s?.renderBefore??null;i._$litPart$=r=new Q(t.insertBefore(T(),e),e,void 0,s??{})}return r._$AI(e),r})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return I}};ne._$litElement$=!0,ne.finalized=!0,re.litElementHydrateSupport?.({LitElement:ne});const ae=re.litElementPolyfillSupport;ae?.({LitElement:ne}),(re.litElementVersions??=[]).push("4.2.2");const oe=1,le=3,de=4;class ce{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,s){this._$Ct=e,this._$AM=t,this._$Ci=s}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}}const he={},ue=(e=>(...t)=>({_$litDirective$:e,values:t}))(class extends ce{constructor(e){if(super(e),e.type!==le&&e.type!==oe&&e.type!==de)throw Error("The `live` directive is not allowed on child or event bindings");if(!(e=>void 0===e.strings)(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===I||t===B)return t;const s=e.element,i=e.name;if(e.type===le){if(t===s[i])return I}else if(e.type===de){if(!!t===s.hasAttribute(i))return I}else if(e.type===oe&&s.getAttribute(i)===t+"")return I;return((e,t=he)=>{e._$AH=t})(e),t}}),pe={card_name:"MG4 Urban Clima",card_description:"Schedule climate runs for the MG4.",temperature:"Temperature",cancel:"Cancel",state:{idle:"Idle",refreshing:"Refreshing car data",running:"Climate running"},interior:"Inside",exterior:"Outside",starts:"Starts used",until:"Ends by",temperature_range:"Allowed: {min}–{max} °C, step {step} °C.",problem_temperature:"Enter a temperature from {min} to {max} °C, in steps of {step} °C.",no_entity:"Pick the Session sensor of this integration.",not_found:"Entity not found: {entity}",editor_entity:"Session sensor",editor_title:"Title",weekly_title:"Weekly schedules",weekly_empty:"No weekly schedules yet.",add_schedule:"Add schedule",edit_schedule:"Edit",delete_schedule:"Delete",days:"Days",weekdays:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],schedule_time:"Time",save_schedule:"Save schedule",problem_days:"Select at least one day.",problem_time:"Choose a time.",pending_target:"Next cycle: {temperature} °C",timezone:"Times use Home Assistant time zone: {timezone}",weekly_ready:"Weekly schedules active",weekly_paused:"Weekly schedules disabled",schedule_switch:"Weekly schedule",enable_schedule:"Enable schedule",disable_schedule:"Disable schedule",schedule_disabled:"Disabled"},_e={en:pe,ro:{card_name:"MG4 Urban Clima",card_description:"Programează porniri ale climatizării MG4.",temperature:"Temperatură",cancel:"Anulează",state:{idle:"Inactiv",refreshing:"Se actualizează datele mașinii",running:"Climatizare pornită"},interior:"În interior",exterior:"În exterior",starts:"Porniri folosite",until:"Se încheie până la",temperature_range:"Permis: {min}–{max} °C, pas {step} °C.",problem_temperature:"Introdu o temperatură între {min} și {max} °C, în pași de {step} °C.",no_entity:"Alege senzorul Sesiune al acestei integrări.",not_found:"Entitate negăsită: {entity}",editor_entity:"Senzor sesiune",editor_title:"Titlu",weekly_title:"Programări săptămânale",weekly_empty:"Nu există programări săptămânale.",add_schedule:"Adaugă programare",edit_schedule:"Editează",delete_schedule:"Șterge",days:"Zile",weekdays:["Lun","Mar","Mie","Joi","Vin","Sâm","Dum"],schedule_time:"Ora",save_schedule:"Salvează programarea",problem_days:"Selectează cel puțin o zi.",problem_time:"Alege ora.",pending_target:"Ciclul următor: {temperature} °C",timezone:"Orele folosesc fusul orar Home Assistant: {timezone}",weekly_ready:"Programări săptămânale active",weekly_paused:"Programări săptămânale dezactivate",schedule_switch:"Programare săptămânală",enable_schedule:"Activează programarea",disable_schedule:"Dezactivează programarea",schedule_disabled:"Dezactivată"}};function me(e){return _e[(e||"en").split("-")[0]]??pe}function ye(e,t){return e.replace(/\{(\w+)\}/g,(e,s)=>String(t[s]??""))}const ge="mg4_urban_clima",$e="mg4-urban-clima-card";class fe extends ne{constructor(){super(...arguments),this._config={},this._error="",this._busy=!1,this._weeklyEditing=null,this._weeklyTime="",this._weeklyTemperature="21",this._weeklyDays=[]}static getConfigElement(){return document.createElement(`${$e}-editor`)}static getStubConfig(e){return{entity:Object.keys(e.states).find(t=>t.startsWith("sensor.")&&"weekly_schedules"in(e.states[t].attributes??{})&&"max_starts"in e.states[t].attributes)??""}}setConfig(e){this._config={...e}}getCardSize(){return 4}get _t(){return me(this.hass?.locale?.language??this.hass?.language)}render(){const e=this._t,t=this._config.entity;if(!t)return this._message(e.no_entity);const s=this.hass?.states[t];if(!s)return this._message(ye(e.not_found,{entity:t}));const i=s.attributes,r=i.min_temperature??17,n=i.max_temperature??33,a=i.temperature_step??1,o=Array.isArray(i.weekly_schedules)?i.weekly_schedules:[],l=o.some(e=>!1!==e.enabled),d=s.state,c=null!==i.interior_temperature&&void 0!==i.interior_temperature,h=null!==i.exterior_temperature&&void 0!==i.exterior_temperature,u=this.hass?.locale?.language??this.hass?.language;return L`<ha-card .header=${this._config.title??e.card_name}>
      <div class="content">
        ${c||h?L`<div class="temps">
              ${c?L`<span class="detail temp-item">
                    <ha-icon icon="mdi:car-seat" aria-hidden="true"></ha-icon>
                    <span>${e.interior}: ${i.interior_temperature} °C</span>
                  </span>`:B}
              ${h?L`<span class="detail temp-item">
                    <ha-icon icon="mdi:car" aria-hidden="true"></ha-icon>
                    <span>${e.exterior}: ${i.exterior_temperature} °C</span>
                  </span>`:B}
            </div>`:B}
        <div class="status status-${"idle"===d&&l?"armed":d}">
          ${"idle"===d&&o.length?l?e.weekly_ready:e.weekly_paused:e.state[d]??d}
        </div>
        ${"running"===d?L`<div class="detail">
              ${e.starts}: ${i.starts??0}/${i.max_starts}
              ${i.deadline?L` · ${e.until} ${p=i.deadline,p?new Date(p).toLocaleString(u,{dateStyle:"short",timeStyle:"short"}):""} · ${e.temperature}: ${i.target_temperature} °C`:B}
            </div>`:B}
        ${null!=i.pending_temperature?L`<div class="detail">${ye(e.pending_target,{temperature:i.pending_temperature})}</div>`:B}

        <section class="weekly">
          <div class="section-header">
            <strong>${e.weekly_title}</strong>
            <button class="icon-button add" aria-label=${e.add_schedule} title=${e.add_schedule}
              ?disabled=${this._busy} @click=${()=>this._editWeekly()}>
              <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>
            </button>
          </div>
          ${this.hass?.config?.time_zone?L`<div class="detail">${ye(e.timezone,{timezone:this.hass.config.time_zone})}</div>`:B}
          ${o.length?L`<div class="schedule-list">
                ${o.map(t=>L`
                  <div class="schedule ${!1===t.enabled?"schedule-disabled":""}">
                    <div class="schedule-info">
                      <strong class="schedule-time">${t.time}</strong>
                      <span class="schedule-temp">${t.temperature} °C</span>
                      ${!1===t.enabled?L`<span class="schedule-badge">${e.schedule_disabled}</span>`:B}
                      <span class="detail schedule-days">${t.days.map(t=>e.weekdays[t]).join(" · ")}</span>
                    </div>
                    <div class="schedule-actions">
                      <input class="schedule-toggle" type="checkbox" role="switch"
                        aria-label=${`${e.schedule_switch} ${t.time}, ${t.days.map(t=>e.weekdays[t]).join(", ")}`}
                        title=${!1===t.enabled?e.enable_schedule:e.disable_schedule}
                        .checked=${ue(!1!==t.enabled)}
                        ?disabled=${this._busy}
                        @change=${e=>this._setWeeklyEnabled(t.id,e.target.checked)} />
                      <button class="icon-button" aria-label=${`${e.edit_schedule} ${t.time}`}
                        title=${e.edit_schedule} ?disabled=${this._busy}
                        @click=${()=>this._editWeekly(t)}>
                        <ha-icon icon="mdi:pencil" aria-hidden="true"></ha-icon>
                      </button>
                      <button class="icon-button" aria-label=${`${e.delete_schedule} ${t.time}`}
                        title=${e.delete_schedule} ?disabled=${this._busy}
                        @click=${()=>this._deleteWeekly(t.id)}>
                        <ha-icon icon="mdi:delete" aria-hidden="true"></ha-icon>
                      </button>
                    </div>
                  </div>
                `)}
              </div>`:L`<div class="detail">${e.weekly_empty}</div>`}
          ${null!==this._weeklyEditing?L`<div class="schedule-editor">
                <div class="row">
                  <label><span>${e.schedule_time}</span>
                    <input type="time" .value=${this._weeklyTime}
                      ?disabled=${this._busy}
                      @input=${e=>{this._weeklyTime=e.target.value,this._error=""}} />
                  </label>
                  <label><span>${e.temperature}</span>
                    <input type="number" min=${r} max=${n} step=${a}
                      .value=${this._weeklyTemperature} ?disabled=${this._busy}
                      @input=${e=>{this._weeklyTemperature=e.target.value,this._error=""}} />
                    <span class="detail">${ye(e.temperature_range,{min:r,max:n,step:a})}</span>
                  </label>
                </div>
                <div class="label">${e.days}</div>
                <div class="day-list">
                  ${e.weekdays.map((e,t)=>L`<button
                    class="day ${this._weeklyDays.includes(t)?"selected":""}"
                    aria-pressed=${this._weeklyDays.includes(t)}
                    ?disabled=${this._busy}
                    @click=${()=>this._toggleDay(t)}>${e}</button>`)}
                </div>
                <div class="buttons">
                  <button class="primary" ?disabled=${this._busy} @click=${this._saveWeekly}>${e.save_schedule}</button>
                  <button ?disabled=${this._busy} @click=${()=>{this._weeklyEditing=null,this._error=""}}>${e.cancel}</button>
                </div>
              </div>`:B}
        </section>

        ${this._error?L`<div class="error" role="alert">${this._error}</div>`:B}

        ${"running"===d||"refreshing"===d?L`<div class="buttons"><button ?disabled=${this._busy} @click=${this._cancel}>${e.cancel}</button></div>`:B}
      </div>
    </ha-card>`;var p}_message(e){return L`<ha-card><div class="content">${e}</div></ha-card>`}async _cancel(){await this._call("cancel",{})}_editWeekly(e){this._weeklyEditing=e?.id??"",this._weeklyTime=e?.time??"",this._weeklyTemperature=String(e?.temperature??21),this._weeklyDays=[...e?.days??[]],this._error=""}_toggleDay(e){this._weeklyDays=this._weeklyDays.includes(e)?this._weeklyDays.filter(t=>t!==e):[...this._weeklyDays,e].sort((e,t)=>e-t),this._error=""}async _saveWeekly(){const e=this.hass?.states[this._config.entity??""]?.attributes;if(!e||null===this._weeklyEditing)return;const t=e.min_temperature??17,s=e.max_temperature??33,i=e.temperature_step??1;if(this._weeklyTime)if(this._weeklyDays.length)if(function(e,t,s,i){if(""===e.trim())return!1;const r=Number(e);if(!Number.isFinite(r)||r<t||r>s)return!1;if(i<=0)return!0;const n=(r-t)/i;return Math.abs(n-Math.round(n))<1e-9}(this._weeklyTemperature,t,s,i)){const e={time:this._weeklyTime,days:this._weeklyDays,temperature:Number(this._weeklyTemperature)};this._weeklyEditing&&(e.schedule_id=this._weeklyEditing),await this._call("save_weekly_schedule",e)&&(this._weeklyEditing=null)}else this._error=ye(this._t.problem_temperature,{min:t,max:s,step:i});else this._error=this._t.problem_days;else this._error=this._t.problem_time}async _deleteWeekly(e){await this._call("delete_weekly_schedule",{schedule_id:e})&&this._weeklyEditing===e&&(this._weeklyEditing=null)}async _setWeeklyEnabled(e,t){await this._call("set_weekly_schedule_enabled",{schedule_id:e,enabled:t})}async _call(e,t){if(!this.hass)return!1;this._busy=!0,this._error="";try{return await this.hass.callService(ge,e,t,{entity_id:this._config.entity}),!0}catch(e){return this._error=e?.message??String(e),!1}finally{this._busy=!1}}}fe.properties={hass:{attribute:!1},_config:{state:!0},_error:{state:!0},_busy:{state:!0},_weeklyEditing:{state:!0},_weeklyTime:{state:!0},_weeklyTemperature:{state:!0},_weeklyDays:{state:!0}},fe.styles=((e,...t)=>{const i=1===e.length?e[0]:t.reduce((t,s,i)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+e[i+1],e[0]);return new r(i,e,s)})`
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
    .weekly {
      display: flex;
      flex-direction: column;
      gap: 10px;
      border-top: 1px solid var(--divider-color);
      padding-top: 14px;
    }
    .section-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .add {
      color: var(--primary-color);
    }
    .icon-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      padding: 8px;
    }
    .icon-button ha-icon {
      width: 20px;
      height: 20px;
      --mdc-icon-size: 20px;
    }
    .schedule-list {
      display: grid;
      gap: 8px;
    }
    .schedule {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px;
      border: 1px solid var(--divider-color);
      border-radius: 8px;
    }
    .schedule-info {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 4px 12px;
      flex: 1 1 180px;
    }
    .schedule-time { font-size: 1.2em; }
    .schedule-temp { color: var(--primary-color); font-weight: 500; }
    .schedule-disabled .schedule-time,
    .schedule-disabled .schedule-temp { color: var(--secondary-text-color); }
    .schedule-badge {
      color: var(--secondary-text-color);
      border: 1px solid var(--divider-color);
      border-radius: 12px;
      padding: 2px 8px;
      font-size: 0.75em;
    }
    .schedule-days { flex-basis: 100%; }
    .schedule-actions, .day-list { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    .schedule-toggle {
      appearance: none;
      box-sizing: border-box;
      position: relative;
      width: 44px;
      height: 24px;
      padding: 0;
      margin: 0 6px;
      border: 1px solid var(--divider-color);
      border-radius: 12px;
      background: var(--secondary-text-color, #757575);
      cursor: pointer;
    }
    .schedule-toggle::after {
      content: '';
      position: absolute;
      top: 2px;
      inset-inline-start: 2px;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: var(--text-primary-color, #fff);
      transition: inset-inline-start 0.15s ease;
    }
    .schedule-toggle:checked { background: var(--primary-color); border-color: var(--primary-color); }
    .schedule-toggle:checked::after { inset-inline-start: calc(100% - 20px); }
    .schedule-toggle:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    @media (prefers-reduced-motion: reduce) {
      .schedule-toggle::after { transition: none; }
    }
    .day { padding: 6px 10px; }
    .day.selected {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .schedule-editor {
      display: flex;
      flex-direction: column;
      gap: 10px;
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 12px;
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
      min-width: 0;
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
  `;class be extends ne{constructor(){super(...arguments),this._config={}}setConfig(e){this._config=e}render(){const e=me(this.hass?.locale?.language??this.hass?.language),t={entity:e.editor_entity,title:e.editor_title},s=[{name:"entity",required:!0,selector:{entity:{filter:{integration:ge,domain:"sensor"}}}},{name:"title",selector:{text:{}}}];return L`<ha-form
      .hass=${this.hass}
      .data=${this._config}
      .schema=${s}
      .computeLabel=${e=>t[e.name]??e.name}
      @value-changed=${this._changed}
    ></ha-form>`}_changed(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e.detail.value},bubbles:!0,composed:!0}))}}be.properties={hass:{attribute:!1},_config:{state:!0}},customElements.get($e)||customElements.define($e,fe),customElements.get(`${$e}-editor`)||customElements.define(`${$e}-editor`,be);const ve=me("en"),xe=window.customCards??=[];xe.some(e=>e.type===$e)||xe.push({type:$e,name:ve.card_name,description:ve.card_description,preview:!1});
