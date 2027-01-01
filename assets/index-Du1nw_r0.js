(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var ee=globalThis,te=ee.ShadowRoot&&(ee.ShadyCSS===void 0||ee.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,re=Symbol(),le=new WeakMap,i=class{constructor(e,t,n){if(this._$cssResult$=!0,n!==re)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(te&&e===void 0){let n=t!==void 0&&t.length===1;n&&(e=le.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),n&&le.set(t,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,re),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce(((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1]),e[0]),e,re),s=(e,t)=>{if(te)e.adoptedStyleSheets=t.map((e=>e instanceof CSSStyleSheet?e:e.styleSheet));else for(let n of t){let t=document.createElement(`style`),r=ee.litNonce;r!==void 0&&t.setAttribute(`nonce`,r),t.textContent=n.cssText,e.appendChild(t)}},c=te?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:f,getOwnPropertySymbols:p,getPrototypeOf:m}=Object,e=globalThis,t=e.trustedTypes,ne=t?t.emptyScript:``,n=e.reactiveElementPolyfillSupport,ie=(e,t)=>e,ae={toAttribute(e,t){switch(t){case Boolean:e=e?ne:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},oe=(e,t)=>!l(e,t),se={attribute:!0,type:String,converter:ae,reflect:!1,useDefault:!1,hasChanged:oe};Symbol.metadata??=Symbol(`metadata`),e.litPropertyMetadata??=new WeakMap;var ce=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=se){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??se}static _$Ei(){if(this.hasOwnProperty(ie(`elementProperties`)))return;let e=m(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(ie(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ie(`properties`))){let e=this.properties,t=[...f(e),...p(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise((e=>this.enableUpdating=e)),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach((e=>e(this)))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach((e=>e.hostConnected?.()))}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach((e=>e.hostDisconnected?.()))}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?ae:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?ae:e.converter;this._$Em=r,this[r]=i.fromAttribute(t,e.type)??this._$Ej?.get(r)??null,this._$Em=null}}requestUpdate(e,t,n){if(e!==void 0){let r=this.constructor,i=this[e];if(n??=r.getPropertyOptions(e),!((n.hasChanged??oe)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{(e=this.shouldUpdate(t))?(this.willUpdate(t),this._$EO?.forEach((e=>e.hostUpdate?.())),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach((e=>e.hostUpdated?.())),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach((e=>this._$ET(e,this[e]))),this._$EM()}updated(e){}firstUpdated(e){}};ce.elementStyles=[],ce.shadowRootOptions={mode:`open`},ce[ie(`elementProperties`)]=new Map,ce[ie(`finalized`)]=new Map,n?.({ReactiveElement:ce}),(e.reactiveElementVersions??=[]).push(`2.1.0`);var r=globalThis,ue=r.trustedTypes,de=ue?ue.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,fe=`$lit$`,pe=`lit$${Math.random().toFixed(9).slice(2)}$`,me=`?`+pe,he=`<${me}>`,ge=document,_e=()=>ge.createComment(``),ve=e=>e===null||typeof e!=`object`&&typeof e!=`function`,ye=Array.isArray,be=e=>ye(e)||typeof e?.[Symbol.iterator]==`function`,xe=`[ 	
\f\r]`,Se=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ce=/-->/g,we=/>/g,Te=RegExp(`>|${xe}(?:([^\\s"'>=/]+)(${xe}*=${xe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,`g`),Ee=/'/g,et=/"/g,tt=/^(?:script|style|textarea|title)$/i,nt=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),h=nt(1),rt=nt(2),it=Symbol.for(`lit-noChange`),g=Symbol.for(`lit-nothing`),at=new WeakMap,ot=ge.createTreeWalker(ge,129);function st(e,t){if(!ye(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return de===void 0?t:de.createHTML(t)}var ct=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=Se;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,(c=o.exec(n))!==null);)u=o.lastIndex,o===Se?c[1]===`!--`?o=Ce:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=Te):(tt.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=Te):o=we:o===Te?c[0]===`>`?(o=i??Se,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?Te:c[3]===`"`?et:Ee):o===et||o===Ee?o=Te:o===Ce||o===we?o=Se:(o=Te,i=void 0);let d=o===Te&&e[t+1].startsWith(`/>`)?` `:``;a+=o===Se?n+he:l>=0?(r.push(s),n.slice(0,l)+fe+n.slice(l)+pe+d):n+pe+(l===-2?t:d)}return[st(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},lt=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=ct(t,n);if(this.el=e.createElement(l,r),ot.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=ot.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(fe)){let t=u[o++],n=i.getAttribute(e).split(pe),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?mt:r[1]===`?`?ht:r[1]===`@`?gt:pt}),i.removeAttribute(e)}else e.startsWith(pe)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(tt.test(i.tagName)){let e=i.textContent.split(pe),t=e.length-1;if(t>0){i.textContent=ue?ue.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],_e()),ot.nextNode(),c.push({type:2,index:++a});i.append(e[t],_e())}}}else if(i.nodeType===8){if(i.data===me)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(pe,e+1))!==-1;)c.push({type:7,index:a}),e+=pe.length-1}}a++}}static createElement(e,t){let n=ge.createElement(`template`);return n.innerHTML=e,n}};function ut(e,t,n=e,r){if(t===it)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=ve(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e))._$AT(e,n,r),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=ut(e,i._$AS(e,t.values),i,r)),t}var dt=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??ge).importNode(t,!0);ot.currentNode=r;let i=ot.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new ft(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new _t(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=ot.nextNode(),a++)}return ot.currentNode=ge,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},ft=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=g,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=ut(this,e,t),ve(e)?e===g||e==null||e===``?(this._$AH!==g&&this._$AR(),this._$AH=g):e!==this._$AH&&e!==it&&this._(e):e._$litType$===void 0?e.nodeType===void 0?be(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==g&&ve(this._$AH)?this._$AA.nextSibling.data=e:this.T(ge.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=lt.createElement(st(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new dt(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=at.get(e.strings);return t===void 0&&at.set(e.strings,t=new lt(e)),t}k(t){ye(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(_e()),this.O(_e()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e&&e!==this._$AB;){let t=e.nextSibling;e.remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},pt=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=g,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=g}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=ut(this,e,t,0),(a=!ve(e)||e!==this._$AH&&e!==it)&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)(s=ut(this,r[n+o],t,o))===it&&(s=this._$AH[o]),a||=!ve(s)||s!==this._$AH[o],s===g?e=g:e!==g&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===g?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},mt=class extends pt{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===g?void 0:e}},ht=class extends pt{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==g)}},gt=class extends pt{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=ut(this,e,t,0)??g)===it)return;let n=this._$AH,r=e===g&&n!==g||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==g&&(n===g||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},_t=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){ut(this,e)}},vt={M:fe,P:pe,A:me,C:1,L:ct,R:dt,D:be,V:ut,I:ft,H:pt,N:ht,U:gt,B:mt,F:_t};(0,r.litHtmlPolyfillSupport)?.(lt,ft),(r.litHtmlVersions??=[]).push(`3.3.0`);var yt=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new ft(t.insertBefore(_e(),e),e,void 0,n??{})}return i._$AI(e),i},bt=globalThis,_=class extends ce{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=yt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return it}};_._$litElement$=!0,_.finalized=!0,bt.litElementHydrateSupport?.({LitElement:_}),(0,bt.litElementPolyfillSupport)?.({LitElement:_}),(bt.litElementVersions??=[]).push(`4.2.0`);var v=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer((()=>{customElements.define(e,t)}))},xt={attribute:!0,type:String,converter:ae,reflect:!1,hasChanged:oe},St=(e=xt,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e)}}throw Error(`Unsupported decorator location: `+r)};function y(e){return(t,n)=>typeof n==`object`?St(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}function b(e){return y({...e,state:!0,attribute:!1})}var Ct=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n);function x(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return Ct(n,r,{get(){let n=e.call(this);return n===void 0&&((n=a(this))!==null||this.hasUpdated)&&t.call(this,n),n}})}return Ct(n,r,{get(){return a(this)}})}}var wt;function Tt(e,t,n){let r=e.indexOf(t),i=n>0?-1:e.length;return e[((r<0?i:r)+n+e.length)%e.length]}function Et({key:e,code:t}){return/^[a-z]$/i.test(e)?e.toLowerCase():/^Key([A-Z])$/.exec(t)?.[1].toLowerCase()}var en=`input, paint-button, a[href], [role="listbox"]`;function tn(e){return e.tagName===`INPUT`?!e.disabled&&(e.type!==`radio`||!!e.checked):!e.hasAttribute?.(`aria-disabled`)}function nn(e){return e?.tagName===`INPUT`&&e.type===`text`}function rn(e,t,n=e[0]){return e.includes(t)?t:n}function an(e){return[...e?.querySelectorAll(`paint-button`)??[]]}function on(e,t=e?.activeElement){let n=an(e);return rn(n,t,n.find(e=>e.hasAttribute(`default-button`)))}function sn(e,t=e.activeElement){let n=on(e,t);an(e).forEach(e=>e.toggleAttribute(`default`,e===n))}function cn(e){let t=e?.activeElement;return t?.spaceHeld?t:void 0}var ln=new Set([`Shift`,`Control`,`Meta`]),un=new Set([`ArrowUp`,`ArrowDown`]);function dn({key:e,altKey:t,repeat:n}){return ln.has(e)?!n:t&&un.has(e)}function fn(e,t){let n=cn(e);return n!==void 0&&n!==t}function pn(e){return e===`Alt`||e===`AltGraph`}function mn({key:e,code:t}){return/^\d$/.test(e)?e:Et({key:e,code:t})??/^Digit(\d)$/.exec(t)?.[1]}function hn(e){return t=>{let n=mn(t);return n===void 0?void 0:e[n]}}function gn(e){let t=cn(e);return t?.forgetSpace(),t?.click(),t!==void 0}function _n(e){e.preventDefault(),e.stopImmediatePropagation()}function vn(e,t,n,{mnemonic:r,afterPress:i}){if(e.ctrlKey||e.metaKey||!e.altKey&&nn(n))return!1;let a=r?.(e);return a?(_n(e),e.altKey&&gn(t)&&i?i(a):a(),!0):(e.altKey&&mn(e)!==void 0&&cn(t)?.forgetSpace(),!1)}function yn(e){let t=cn(e.currentTarget?.getRootNode?.());t?(e.preventDefault(),t.forgetSpace()):e.composedPath().some(({tagName:e,disabled:t})=>e===`PAINT-BUTTON`||e===`INPUT`&&!t)||e.preventDefault()}function bn(e,t){e.updateComplete.then(()=>requestAnimationFrame(()=>e.shadowRoot?.querySelector(t)?.focus()))}function xn(e,t){e.updateComplete.then(()=>e.shadowRoot?.querySelector(t)?.focus())}function Sn(e,t){return!Number.isFinite(t)||t<=0?1:Math.round(e/t*1e3)/1e3}function S(e){let t=e??void 0;for(;t;){if(t.localName===`paint-app`)return t.isConnected?t:null;t=t.getRootNode().host}return null}function Cn(e){let t=e.getRootNode();return!!e.shadowRoot?.activeElement||t.activeElement===e}function wn(e){let t=S(e)?.getRootNode();return t?.host&&t.activeElement?t:document}function Tn(e,t,n,r,i=n){let a=r===`offset`?4:0;return{x:En(e.x,t.width,[n.x,n.x+n.width],[i.x,i.x+i.width]),y:En(e.y,t.height,[n.y,n.y+n.height-a],[i.y,i.y+i.height-a])}}function En(e,t,n,r){return t<=n[1]-n[0]?Math.max(n[0],Math.min(e,n[1]-t)):Math.max(r[0],Math.min(n[0],r[1]-t))}var er={left:4,top:22,right:4,bottom:4};function tr(e,t){let n=Math.max(e.x,0),r=Math.max(e.y,0),i=Math.min(e.x+e.width,t.width)-n,a=Math.min(e.y+e.height,t.height)-r;return i>0&&a>0?{x:n,y:r,width:i,height:a}:{...e}}function nr({left:e,top:t,width:n,height:r}){return{x:e,y:t,width:n,height:r}}function rr(e){let t=S(e);if(!t)return;let n=e.getBoundingClientRect(),r=Sn(n.width,Number.parseFloat(getComputedStyle(e).width)),i=(e,t)=>({x:(e-n.left)/r,y:(t-n.top)/r}),a=e=>({...i(e.x,e.y),width:e.width/r,height:e.height/r}),o=nr(t.getBoundingClientRect()),s=e.ownerDocument.body,c=s&&function(e,t){return dr({...e,x:e.x-t.x,y:e.y-t.y},t)}(function(e,t){let n=getComputedStyle(e),r=e.getBoundingClientRect(),i=Number.parseFloat(n.marginTop)*t,a=Number.parseFloat(n.marginRight)*t,o=Number.parseFloat(n.marginBottom)*t,s=Number.parseFloat(n.marginLeft)*t;return{x:r.left-s,y:r.top-i,width:r.width+s+a,height:r.height+i+o}}(t,r),function(e,t){let n=getComputedStyle(e),r=e.getBoundingClientRect(),i=e=>(Number.parseFloat(n.getPropertyValue(`padding-${e}`))+Number.parseFloat(n.getPropertyValue(`border-${e}-width`)))*t;return{x:r.left+i(`left`),y:r.top+i(`top`),width:r.width-i(`left`)-i(`right`),height:r.height-i(`top`)-i(`bottom`)}}(s,r))?s.getBoundingClientRect():void 0,l=document.documentElement,u={width:l.clientWidth,height:l.clientHeight};return{dialog:e,size:{width:n.width/r,height:n.height/r},toOwn:i,toOwnBox:a,scale:r,app:a(o),room:a(tr(o,u)),visible:a({x:0,y:0,...u}),body:c&&a(nr(c))}}function ir(e,t,n,r,i){let a=e.getBoundingClientRect?.(),o=t&&a?Tn(n,{width:i??a.width/t.scale,height:a.height/t.scale},t.room,r,t.visible):n;e.position={x:Math.round(o.x),y:Math.round(o.y)},e.moveWindow(),t&&a&&(sr(t,a),function(e,t,n,r){if(or.has(e)||!(`addController`in e))return;or.add(e);let i=new ar(e,t,n,r);e.addController(i)}(t.dialog,e,r,i))}var ar=class{constructor(e,t,n,r){this.dialog=e,this.window=t,this.kind=n,this.width=r,this.keep=()=>{let e=rr(this.dialog);e&&(ir(this.window,e,this.window.position,this.kind,this.width),function(e){let t=e.shadowRoot?.activeElement??null;for(;t?.shadowRoot?.activeElement;)t=t.shadowRoot.activeElement;t&&lr(e,t)}(this.dialog))}}hostConnected(){let e=S(this.dialog);!this.observer&&e&&(this.observer=new ResizeObserver(this.keep),this.observer.observe(e),globalThis.addEventListener(`resize`,this.keep))}hostDisconnected(){this.observer?.disconnect(),this.observer=void 0,globalThis.removeEventListener(`resize`,this.keep)}},or=new WeakSet;function sr(e,t){let n={width:t.width/e.scale,height:t.height/e.scale};{let t=e.dialog,r=function(e,t,n,r){return(e.width>n.width||e.height>n.height)&&(dr(t,n)||ur(t,n,r))}(n,e.visible,e.size,e.body);t.style.overflow=r?`auto`:``,cr.has(t)||(cr.add(t),(t.shadowRoot??t).addEventListener(`focusin`,e=>{let n=e.composedPath()[0];n instanceof Element&&lr(t,n)}))}}var cr=new WeakSet;function lr(e,t){let n=rr(e);(e.style.overflow===`auto`||n&&ur(n.visible,n.size,n.body))&&t.scrollIntoView({block:`nearest`,inline:`nearest`})}function ur(e,t,n){return!!n&&dr(n,t)&&e.x>=-.5&&e.y>=-.5&&e.x+e.width<=t.width+.5&&e.y+e.height<=t.height+.5&&!dr(e,t)}function dr(e,t){return Math.abs(e.x)<=.5&&Math.abs(e.y)<=.5&&Math.abs(e.width-t.width)<=.5&&Math.abs(e.height-t.height)<=.5}var fr={x:6,y:22};function pr(e){let t=(e.getRootNode().querySelector?.(`paint-dialog-thumbnail`))?.shadowRoot?.querySelector(`paint-window`);return t&&!t.hasAttribute(`inactive`)?t:void 0}var mr={x:48,y:26},hr={x:24,y:26};function gr(e,t,n,r){let i=rr(e),a=t&&function(e,t){let n=(n,r)=>t?.toOwn(n,r)??{x:n-e.getBoundingClientRect().left,y:r-e.getBoundingClientRect().top},r=pr(e);if(r){let{left:e,top:t}=r.getBoundingClientRect(),i=n(e,t);return{x:i.x+fr.x,y:i.y+fr.y}}let i=e.getRootNode().querySelector?.(`paint-menu-bar`);if(!i)return;let a=i.getBoundingClientRect();return n(a.left,a.bottom)}(e,i);t&&a&&ir(t,i,{x:a.x+n.x,y:a.y+n.y},`offset`,r)}function _r(e,t,n){vr(e,t,n??pr(e))}function vr(e,t,n){let r=rr(e),i=t?.getBoundingClientRect?.();t&&r&&i&&ir(t,r,function(e,t){return{x:e.x+Math.floor(e.width/2)-Math.floor(t.width/2),y:e.y+Math.floor(e.height/2)-Math.floor(t.height/2)}}(n?r.toOwnBox(nr(n.getBoundingClientRect())):function(e){let{left:t,top:n,right:r,bottom:i}=er;return{x:e.x-t,y:e.y-n,width:e.width+t+r,height:e.height+n+i}}(r.app),{width:i.width/r.scale,height:i.height/r.scale}),`centred`)}function yr(e,t){e.updateComplete.then(()=>requestAnimationFrame(()=>t(e.shadowRoot?.querySelector(`paint-window`)??void 0)))}function br(e=document){let t=e.activeElement;for(;t?.shadowRoot?.activeElement;)t=t.shadowRoot.activeElement;return t}var xr={pageUsedLast:!1},Sr=new Set,Cr=new Set,wr=new WeakMap;function Tr(e){let t=xr.active;(xr=function(e,t){switch(t.kind){case`press`:case`focus`:return!t.app&&t.onBody?e:{active:t.app,pageUsedLast:!t.app};case`connect`:return!e.active&&!e.pageUsedLast&&t.onBody?{active:t.app,pageUsedLast:!1}:e;case`disconnect`:return e.active===t.app?{...e,active:void 0}:e}}(xr,e)).active!==t&&Cr.forEach(t=>t(e.kind))}var Er=e=>!e||e===window||e===document||e===document.body||e===document.documentElement;function ei(e){if(Cn(e))return;let t=br();Er(t??void 0)||t.blur?.()}function ti(e,t){let n=function(e){for(let t of e.composedPath()){let e=Sr.has(t)?t:wr.get(t);if(e)return e}}(e),r=e.composedPath()[0];(n||!function(e){return[...Sr].some(t=>{let n=t.getRootNode().host;for(;n&&n!==e;)n=n.getRootNode().host;return!!n})}(r))&&(Tr({kind:t,app:n,onBody:Er(r)}),n&&t===`press`&&ei(n))}var ni=e=>ti(e,`press`),ri=e=>ti(e,`focus`),ii=e=>{let t=e.currentTarget;Tr({kind:`press`,app:t,onBody:!1}),ei(t)},ai=e=>Tr({kind:`focus`,app:e.currentTarget,onBody:!1}),oi=e=>{let t=e.currentTarget,n=e.relatedTarget??void 0;Er(n)||Sr.has(n)||wr.has(n)||n.getRootNode().addEventListener(`focusin`,()=>{xr.active===t&&!Cn(t)&&Tr({kind:`focus`,app:void 0,onBody:!1})},{capture:!0,once:!0})};function si(){return xr.active?.isConnected?xr.active:void 0}function C(e){let t=S(e);return!!t&&t===xr.active}function ci(e){return Cr.add(e),()=>Cr.delete(e)}var li=new Set([`Shift`,`Control`,`Meta`]);function ui(e){return pn(e)||e===`F10`}var di=new Set([`ArrowDown`,`ArrowUp`,`Enter`]),fi=new Set([`ArrowLeft`,`ArrowRight`,`F2`]),pi=new Set([`F3`,`F4`,`F5`,`F6`]);function mi({key:e,ctrlKey:t,shiftKey:n,metaKey:r}){return e===`ContextMenu`||e===`F1`&&(!!n||!!t)||e===`Tab`&&!!t||!r&&fi.has(e)||!r&&!n&&!t&&pi.has(e)}function hi({key:e,ctrlKey:t,shiftKey:n}){return e===`Alt`&&!!t||e===`F10`&&!!n}function gi(e,{key:t},n=!1){return e!==`armed`||li.has(t)?e:ui(t)&&!n?`waiting`:`off`}var _i={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1},vi={y:`yes`,n:`no`},yi=new WeakSet,bi=new WeakSet;function xi(e){return!!e&&(yi.has(e)||bi.has(e))}var Si=new WeakMap,Ci=[`pointerdown`,`pointerup`,`contextmenu`];function wi(e){return e.type===`contextmenu`||e.button!==0}var Ti=class{constructor(e,t){this.host=e,this.options=t,this.keyDownListener=e=>this.onKeyDown(e),this.keyUpListener=e=>this.onKeyUp(e),this.focusListener=()=>this.showDefaultButton(),this.pointerListener=e=>{xi(this.host)&&wi(e)?(e.preventDefault(),e.stopPropagation()):e.type===`pointerdown`&&(this.setAltTap(`off`),e.composedPath()[0]===this.host&&this.host.shadowRoot?.activeElement&&e.preventDefault())},this.windowBlurListener=()=>{this.setAltTap(`off`)},this.altTap=`off`,this.blurListener=e=>this.showDefaultButton(e.relatedTarget),this.messages=0,this.afterMessages=[],this.actions={...this.options,afterPress:e=>this.afterPress(e)},e.addController(this)}get showsMessage(){return this.messages>0}async showMessage(e){this.messages++,this.showDefaultButton();try{return await e()}finally{this.messages--,this.showDefaultButton(),this.showsMessage||this.afterMessages.splice(0).forEach(e=>this.afterPress(e))}}hostConnected(){window.addEventListener(`keydown`,this.keyDownListener,!0),Si.set(this.host,this),window.addEventListener(`keyup`,this.keyUpListener,!0),window.addEventListener(`blur`,this.windowBlurListener),Ci.forEach(e=>this.host.addEventListener(e,this.pointerListener,!0)),this.host.renderRoot.addEventListener(`focusin`,this.focusListener),this.host.renderRoot.addEventListener(`focusout`,this.blurListener),this.stopFollowingActivity=ci(()=>{C(this.host)||this.setAltTap(`off`)}),this.showDefaultButton()}hostDisconnected(){this.afterMessages=[],this.setAltTap(`off`),Si.delete(this.host),window.removeEventListener(`keydown`,this.keyDownListener,!0),window.removeEventListener(`keyup`,this.keyUpListener,!0),window.removeEventListener(`blur`,this.windowBlurListener),Ci.forEach(e=>this.host.removeEventListener(e,this.pointerListener,!0)),this.host.renderRoot.removeEventListener(`focusin`,this.focusListener),this.host.renderRoot.removeEventListener(`focusout`,this.blurListener),this.stopFollowingActivity?.()}hostUpdated(){this.showDefaultButton()}showDefaultButton(e){let t=this.host.shadowRoot;t&&(this.showsMessage?function(e){an(e).forEach(e=>e.toggleAttribute(`default`,!1))}(t):sn(t,e))}afterPress(e){this.host.isConnected&&(this.showsMessage?this.afterMessages.push(e):e())}onKeyDown(e){if(!C(this.host)||this.showsMessage)return;dn(e)&&cn(this.host.shadowRoot)?.forgetSpace();let t=this.host.shadowRoot?.querySelector(`paint-window`);t?.endDragByKey(e)||t?.dropsKeyOfDrag(e)||this.takesAltTapKey(e)||!function(e,t,n){if(e.key===`Escape`)return _n(e),n.cancels?.()===!1?cn(t)?.forgetSpace():gn(t)&&n.afterPress?n.afterPress(n.cancel):n.cancel(),!0;let r=e.composedPath()[0];if(e.key===`Enter`)return r?.tagName===`PAINT-BUTTON`||r?.tagName===`A`||(e.preventDefault(),on(t)?.click()),!0;if(e.key===`Tab`){_n(e);let n=e.shiftKey?void 0:cn(t);return function(e,t){let n=Tt([...e?.querySelectorAll(en)??[]].filter(tn),e?.activeElement,t);n?.focus(),nn(n)&&n.select()}(t,e.shiftKey?-1:1),n?.click(),!0}return vn(e,t,r,n)}(e,this.host.shadowRoot,this.actions)&&!this.moveAmongButtons(e)&&this.options.onOtherKey?.(e)}moveAmongButtons(e){let t=this.host.shadowRoot,n=t?.activeElement,r=[...t?.querySelectorAll(`paint-button`)??[]];if(this.options.buttonArrows===!1||!r.includes(n))return!1;let i=function(e,t,n,r){let i=_i[e.key];if(!i)return;if(e.altKey)return{};let a=r&&t.includes(n);return{focus:Tt(t,n,i),press:a?n:void 0}}(e,r,n,cn(t)!==void 0);return i?(e.preventDefault(),e.stopImmediatePropagation(),i.focus?.focus(),i.press?.click(),!0):!1}takesAltTapKey(e){if(this.altTap!==`waiting`&&pn(e.key)&&this.options.altWaits?.()===!1)return!1;let t=function(e,t){return ui(t.key)?t.repeat?{state:e,takes:t.key===`F10`}:e===`waiting`?{state:`off`,takes:!0}:hi(t)?{state:`off`,takes:!1}:{state:`armed`,takes:t.key===`F10`}:t.key===`Control`&&e===`armed`?{state:`off`,takes:!1}:li.has(t.key)?{state:e,takes:!1}:e===`waiting`?function(e){if(mi(e))return{state:`waiting`,takes:!0};let{key:t,code:n}=e;return di.has(t)||n===`Space`?{state:`off`,takes:!0,opensMenu:!0}:t===`Escape`||t===`Tab`?{state:`off`,takes:!0}:{state:`off`,takes:t.length===1}}(t):{state:`off`,takes:!1}}(this.altTap,e);return this.setAltTap(t.state),t.takes&&(e.preventDefault(),e.stopImmediatePropagation()),t.opensMenu&&this.options.titleMenu?.open(),t.takes}onKeyUp(e){this.showsMessage||this.setAltTap(gi(this.altTap,e,this.options.titleMenu?.isOpen()))}waitAsAfterAlt(){this.setAltTap(`waiting`)}setAltTap(e){this.altTap=e,e===`waiting`?yi.add(this.host):yi.delete(this.host)}};function Ei({x:e,y:t},n){return{x:(e-n.origin.x)/n.scale,y:(t-n.origin.y)/n.scale}}function ea({x:e,y:t},n){return{x:n.origin.x+e*n.scale,y:n.origin.y+t*n.scale}}function ta(e,t){return{...Ei(e,t),width:e.width/t.scale,height:e.height/t.scale}}var na=100;function ra(e){let t=e.shadowRoot;if(!t)return;let n=e.ownerDocument.createElement(`div`);Object.assign(n.style,{position:`absolute`,left:`0`,top:`0`,width:`${na}px`,height:`0`,visibility:`hidden`}),t.appendChild(n);let{left:r,top:i,width:a}=n.getBoundingClientRect();return n.remove(),{origin:{x:r,y:i},scale:a/na||1}}function ia(){return{width:globalThis.innerWidth,height:globalThis.innerHeight}}function aa(e){if(!e||e.getClientRects().length===0||getComputedStyle(e).position===`static`)return;let{left:t,top:n,width:r,height:i}=e.getBoundingClientRect();return{x:t,y:n,width:r,height:i}}function oa(e,t=ia()){let n=S(e),r=aa(n);return!n||!r?{x:0,y:0,...t}:tr(function(e,t){let n=e.x,r=e.y,i=e.x+e.width,a=e.y+e.height;for(let e of t)n=Math.max(n,e.x),r=Math.max(r,e.y),i=Math.min(i,e.x+e.width),a=Math.min(a,e.y+e.height);return i>n&&a>r?{x:n,y:r,width:i-n,height:a-r}:void 0}(r,function(e){let t=[],n=la(e),r=e.ownerDocument.documentElement;for(;n&&n!==r;){let{overflowX:e,overflowY:r}=getComputedStyle(n);if(e!==`visible`||r!==`visible`){let e=n.getBoundingClientRect();t.push({x:e.left+n.clientLeft,y:e.top+n.clientTop,width:n.clientWidth,height:n.clientHeight})}n=la(n)}return t}(n))??r,t)}var sa={origin:{x:0,y:0},scale:1};function ca(e,t=ia()){let n=S(e),r=(n&&ra(n))??sa;return ta(aa(n)??{x:0,y:0,...t},r)}function la(e){return e.assignedSlot??e.parentElement??(e.getRootNode().host||null)}var ua=`paint-area-resize`;function da(e,t){let n=e.getRootNode();return n.addEventListener(ua,t),()=>n.removeEventListener(ua,t)}var fa,pa=new Set;function ma(e,t){let n=t?e:void 0;(t||fa===e)&&n!==fa&&(fa=n,ha())}function ha(){pa.forEach(e=>e())}var ga=new Set;function w(e){let t=e===void 0?void 0:S(e);return[...ga].some(n=>n.isConnected&&(e===void 0||S(n)===t))}function T(e,t,n={}){let r=S(e)?.shadowRoot;return r?new Promise(e=>{let i=document.createElement(t);Object.entries(n).forEach(([e,t])=>i[e]=t),i.addEventListener(`close`,t=>{ga.delete(i),i.remove(),ha(),e(t.detail)}),r.appendChild(i),ga.add(i),ha()}):Promise.resolve(void 0)}var _a={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},va=e=>(...t)=>({_$litDirective$:e,values:t}),ya=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}},E=va(class extends ya{constructor(e){if(super(e),e.type!==_a.ATTRIBUTE||e.name!==`style`||(e.strings?.length??0)>2)throw Error(`inlineStyle must be the only expression of a style attribute.`)}render(e){return Object.entries(e).filter(([,e])=>e!==void 0).map(([e,t])=>`${e}: ${t};`).join(` `)}update(e,[t]){let n=this.render(t);if(n!==this.previousCssText){this.previousCssText=n;let{style:r}=e.element;{let e=r;for(;e.length>0;)e.removeProperty(e.item(0));for(let[n,r]of Object.entries(t))r!==void 0&&e.setProperty(n,r)}}return it}}),ba=2,xa={x:0,y:0};function Sa({x:e,y:t,width:n,height:r},i,a=xa){let o=e*i-ba,s=t*i-ba,c=(e+n)*i-1+ba,l=(t+r)*i-1+ba,u=o+Math.ceil((c-o+1)/2),d=s+Math.ceil((l-s+1)/2);return{left:o,top:s,right:c,bottom:l,middle:{x:u,y:d},patternOffset:{x:eo(o-a.x,8),y:eo(s-1-a.y,8)},handles:[{x:o,y:s},{x:u,y:s},{x:c,y:s},{x:o,y:d},{x:c,y:d},{x:o,y:l},{x:u,y:l},{x:c,y:l}]}}function Ca({horizontal:e,vertical:t}){return e===`middle`&&t===`middle`}function wa({left:e,top:t,right:n,bottom:r,middle:i},a){let o=Math.floor(a.x),s=Math.floor(a.y);if(o<e-1||o>n+1||s<t-1||s>r+1)return;let c=Ea(o,e,i.x,n),l=Ea(s,t,i.y,r);return c===void 0||l===void 0?{horizontal:`middle`,vertical:`middle`}:{horizontal:[`left`,`middle`,`right`][c],vertical:[`top`,`middle`,`bottom`][l]}}function Ta(e){let{horizontal:t,vertical:n}=e;return Ca(e)?`move`:n===`middle`?`ew-resize`:t===`middle`?`ns-resize`:t===`left`==(n===`top`)?`nwse-resize`:`nesw-resize`}function Ea(e,t,n,r){return e===t||e===t+1?0:Math.abs(e-r)<=1?2:Math.abs(e-n)<=1?1:void 0}function eo(e,t){return(e%t+t)%t}function to({x:e,y:t},n){let r=n.x??0,i=n.y??0;return{x:Math.min(Math.max(e,r),r+n.width-1),y:Math.min(Math.max(t,i),i+n.height-1)}}var no={command:`move`,caption:`Move`,mnemonic:`M`},ro={command:`size`,caption:`Size`,mnemonic:`S`},io={command:`close`,caption:`Close`,mnemonic:`C`,shortcut:`Alt+F4`,isDefault:!0};function ao({x:e,y:t,height:n}){return{x:e,y:t+n}}function oo({code:e,altKey:t,ctrlKey:n,metaKey:r}){return e===`Space`&&t&&!n&&!r}var so=new Set([`Enter`,`ArrowDown`,`ArrowUp`]),co=new Set([`Shift`,`Control`,`F2`,`ArrowRight`]),lo={ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0},ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1}};function uo({following:e}){return e?`default`:`move`}function fo({handle:e,mouseMoved:t}){return e.horizontal!==`middle`||e.vertical!==`middle`?Ta(e):t?`move`:`default`}var po={toolBox:[`left`,`right`],colorBox:[`bottom`,`top`]};function mo(e){return`${e}Place`}var ho={toolBox:{docked:!0,side:`left`,offset:0},colorBox:{docked:!0,side:`bottom`,offset:0}};function go(e){return po.toolBox.includes(e)?`toolBox`:`colorBox`}var _o={toolBox:{width:59,height:271},colorBox:{width:257,height:49}},vo={left:3,top:19,right:3,bottom:3};function yo(e){return e===`left`||e===`right`}function bo(e,t,n){let r=yo(e)?{x:0,y:n}:{x:n,y:0};return{x:t.x-1+r.x,y:t.y+1+r.y,..._o[go(e)]}}function xo({x:e,y:t,width:n,height:r}){return{x:e-vo.left,y:t-vo.top,width:n+vo.left+vo.right,height:r+vo.top+vo.bottom}}function So(e,t,{x:n,y:r}){if(e===`toolBox`){let e=t===`right`?2:1;return n>=e&&n<=e+55&&r>=1&&r<=271}let i=t===`top`?1:2;return n>=1&&n<=257&&r>=i&&r<=i+45}var Co={toolBox:{above:2,short:1},colorBox:{above:0,short:0}};function wo({bar:e,docks:t,place:n,pointer:r},i,a){let o={x:i.x-r.x,y:i.y-r.y},s,c,l=po[e];if(n.docked){let r=bo(n.side,t[n.side].corner,n.offset);s={...r,x:r.x+o.x,y:r.y+o.y},c=xo(s);let{above:i,short:u}=Co[e],d={...r,y:r.y-i,height:r.height+i-u};if(!a&&function(e,t){return e.x<t.x+t.width&&t.x<e.x+e.width&&e.y<t.y+t.height&&t.y<e.y+e.height}(s,d))return{box:s,docks:!0,side:n.side};l=l.filter(e=>e!==n.side)}else c={...xo({x:0,y:0,..._o[e]}),x:n.x+o.x,y:n.y+o.y},s={x:Math.min(c.x+vo.left,i.x+1),y:Math.min(c.y+vo.top,i.y+1),..._o[e]};let u=l.find(e=>To(e,s,t[e]));return!a&&u?{box:s,docks:!0,side:u}:{box:c,docks:!1}}function To(e,t,{corner:n,room:r}){let i=bo(e,n,0),a=t.y-i.y<r;if(e===`left`)return t.x<=i.x+2&&a;if(e===`right`)return t.x>=i.x-1&&t.x<=i.x+i.width&&a;if(e===`top`)return t.y<=i.y;let o=i.y+i.height-1;return t.y<=o+3&&t.y+t.height-1>=o+1}function Eo(e,t,n){let r=_o[go(e)],i=yo(e)?r.height:r.width;return Math.max(0,Math.min(t,n-i))}var es={top:4,bottom:18},ts={left:19,right:7},ns=8;function rs({x:e,y:t,width:n,height:r},i){let a=i.x??0,o=i.y??0,s=a+i.width-1-(n-ts.right),c=o+i.height-1-es.bottom;return{x:Math.max(a+ns-(n-ts.left),Math.min(e,s)),y:Math.max(o-es.top,Math.min(t,c)),width:n,height:r}}function is(e,t,n,r){if(t.docked)return{...t,offset:Eo(t.side,t.offset,n)};let{x:i,y:a}=rs({...xo({x:0,y:0,..._o[e]}),x:t.x,y:t.y},r);return{docked:!1,x:i,y:a}}function as(e,t,n){let r=Math.floor(e.x),i=Math.floor(e.y);if(r<0||i<0||r>=t.width||i>=t.height)return;let[a,o]=[r<4,r>=t.width-4],[s,c]=[i<4,i>=t.height-4];if(!a&&!o&&!s&&!c)return;let l=(e,t,r)=>function(e,t,n){return e<n?`start`:e>=t-n?`end`:`middle`}(e,t,r?4:n);return{horizontal:os[l(r,t.width,a||o)],vertical:ss[l(i,t.height,s||c)]}}var os={start:`left`,middle:`middle`,end:`right`},ss={start:`top`,middle:`middle`,end:`bottom`};function cs(e,{horizontal:t,vertical:n},r,i){let[a,o]=ls(e.x,e.width,t,r.x,i.width),[s,c]=ls(e.y,e.height,n,r.y,i.height);return{x:a,y:s,width:o,height:c}}function ls(e,t,n,r,i){if(n===`left`||n===`top`){let n=Math.max(i,t-r);return[e+t-n,n]}return n===`right`||n===`bottom`?[e,Math.max(i,t+r)]:[e,t]}function us(e,{horizontal:t,vertical:n},r,i){return{x:ds(e.x,e.width,t,r.x,i.x,i.width),y:ds(e.y,e.height,n,r.y,i.y,i.height)}}function ds(e,t,n,r,i,a){return n===`left`||n===`top`?Math.max(r,Math.min(0,i-e)):n===`right`||n===`bottom`?Math.min(r,Math.max(0,i+a-e-t)):r}var fs={left:-50,right:45,bottom:45};function ps(e,t){let n=e.x-t.x;return n>=fs.left&&n<=fs.right&&e.y-t.y<=fs.bottom}var ms={width:72,height:72};function hs({width:e,height:t}){return{width:e,height:t-16}}function gs(e,t){return function(e,t){let n=(e,t,n)=>Math.max(n,Math.min(Math.round(e),t));return{width:n(e.width,t.width,ms.width),height:n(e.height,t.height,ms.height)}}(e,{width:Math.floor((t.width-1)/2),height:Math.floor(t.height/2)})}var _s=22,vs=6,ys={does:`nothing`};function bs(e,t){let n=Math.floor(e.x),r=Math.floor(e.y),i=n>=t.width-4,a=r>=t.height-4;if(i||a)return function(e,t,n){return e<_s?ys:e>=t-_s?{does:`size`,handle:{horizontal:`right`,vertical:`bottom`}}:{does:`size`,handle:n?{horizontal:`right`,vertical:`middle`}:{horizontal:`middle`,vertical:`bottom`}}}(i?r:n,i?t.height:t.width,i);let o=(e,t)=>e>=vs&&e<t-vs;return o(n,t.width)&&o(r,t.height)?{does:`undock`}:ys}function xs({width:e,height:t}){return{width:e,height:t+16}}function Ss(e,t,n){let r={x:e.x+t.x,y:e.y+t.y},i=(t.x!==0||t.y!==0)&&!ps(r,n),a=i?xs(e):e;return{box:{...r,width:a.width,height:a.height},floats:i}}var Cs=2,ws={size:{width:0,height:0},frames:0,settled:!1};function Ts({element:e}){return e?.scrollPosition??{x:0,y:0}}function Es(e){let{element:t,magnifierSize:n}=e;if(t?.scrollOffset)return t.scrollOffset;let{x:r,y:i}=Ts(e);return{x:r*n,y:i*n}}function ec(e){let{canvas:t,element:n}=e,r={width:t?.width??0,height:t?.height??0},i=n?.viewSize;if(!i)return{x:0,y:0,...r};let a=Ts(e),[o,s]=tc(a.x,i.width,r.width),[c,l]=tc(a.y,i.height,r.height);return{x:o,y:c,width:s,height:l}}function tc(e,t,n){let r=Math.max(0,e-3),i=Math.min(n,e+t-3);return[r,Math.max(0,i-r)]}var nc={width:120,height:120},rc={width:64,height:64},ic=19,ac={x:9,y:9};function oc({width:e,height:t},n=!1){let r=n?0:16;return{width:e-12,height:t-12-r}}function sc(e,t,n){let r=t<=n?0:Math.min(e>0?e:-3,t-n),i=Math.max(0,r),a=i-r;return[i,a,Math.min(t-i,n-a)]}function cc(e,t){return rs(e,t)}function lc(e,t){return t?.shown.x===e.x&&t.shown.y===e.y?{...t.own}:{...e}}function uc(e,t){return as(e,t,ic)}function dc(e,t,n){return cs(e,t,n,rc)}var fc=2,{I:pc}=vt,mc={},hc=(e,t=mc)=>e._$AH=t,gc=va(class extends ya{constructor(){super(...arguments),this.key=g}render(e,t){return this.key=e,t}update(e,[t,n]){return t!==this.key&&(hc(e),this.key=t),n}});function _c(e,t,n=null,r=``,i=`ok`,a){return T(e,`paint-dialog-message-box`,{prompt:t,icon:n,title:r,layout:i,...a?{over:a}:{}})}function vc(e,t){return T(e,`paint-dialog-message-box`,{prompt:t,icon:`warning`,title:`Paint`,layout:`ok`,closeDisabled:!0})}function yc(e,t){let n=e.shadowRoot?.querySelector(`paint-window`);return T(e,`paint-dialog-message-box`,{prompt:t,icon:`warning`,title:`Paint`,layout:`ok`,closeDisabled:!0,...n?{over:n}:{}})}var bc=16384,xc=67108864;function Sc(e,t){return Number.isInteger(e)&&Number.isInteger(t)&&e>0&&t>0&&e<=16384&&t<=16384&&e*t<=67108864}async function Cc(e){await _c(e,`There is not enough memory or resources to complete operation.
Close some programs, and then try again.`,`error`,`Paint`)}var wc=`paint.canvasSize`;function Tc(e,t=D()){try{let e=JSON.parse(t?.getItem(`paint.canvasSize`)??``);if(tl(e)&&Sc(e.width,e.height))return{width:e.width,height:e.height}}catch{}return e}function Ec(e=D()){let{width:t,height:n}=globalThis.screen;return Tc({width:t,height:n},e)}function el({width:e,height:t},n=D()){try{n?.setItem(wc,JSON.stringify({width:e,height:t}))}catch{}}function D(){try{return globalThis.localStorage??null}catch{return null}}function tl(e){return typeof e==`object`&&!!e&&`width`in e&&`height`in e&&typeof e.width==`number`&&typeof e.height==`number`}var nl=`paint.thumbnailWindow`;function rl(e=D()){let t={};try{let n=JSON.parse(e?.getItem(`paint.thumbnailWindow`)??``);typeof n==`object`&&n&&(t=n)}catch{}let n=function(e){let t=al(e,rc);if(!t)return;let{x:n,y:r}=e;return ol(n)&&ol(r)?{x:n,y:r,...t}:void 0}(t.window),r=al(t.docked,{width:0,height:0});return{...n&&{thumbnailWindow:n},...r&&{thumbnailDock:{offset:{x:0,y:0},size:r,kept:r,made:!1}}}}function il({thumbnailWindow:e,thumbnailDock:t},n=D()){try{n?.setItem(nl,JSON.stringify({window:e,docked:t?.kept}))}catch{}}function al(e,t){if(typeof e!=`object`||!e)return;let{width:n,height:r}=e;return ol(n)&&ol(r)&&n>0&&r>0&&n>=t.width&&r>=t.height?{width:n,height:r}:void 0}function ol(e){return Number.isFinite(e)}var sl=`paint.showThumbnail`;function cl({magnifierSize:e,view:t}){return t.thumbnail&&e!==1}function ll(e,t,n=D()){e.view.thumbnail=t;try{n?.setItem(sl,JSON.stringify(t))}catch{}}function ul(e=D()){try{let t=e?.getItem(`paint.showThumbnail`)??null;return t===null||t===`true`}catch{return!0}}function dl(e,t,n=D()){e.magnifierSize===1&&t!==1&&e.view.thumbnail&&ll(e,!1,n)}var fl=`paint.bars`,pl=[`toolBox`,`colorBox`];function ml(e=D()){let t={};try{let n=JSON.parse(e?.getItem(`paint.bars`)??``);typeof n==`object`&&n&&(t=n)}catch{}let n={toolBox:!0,colorBox:!0,toolBoxPlace:ho.toolBox,colorBoxPlace:ho.colorBox};for(let e of pl){let r=t[e],i=_l(e,t[mo(e)]);typeof r==`boolean`&&i&&(n[e]=r,n[mo(e)]=i)}return n}function hl({toolBox:e,colorBox:t,toolBoxPlace:n,colorBoxPlace:r},i=D()){try{i?.setItem(fl,JSON.stringify({toolBox:e,colorBox:t,toolBoxPlace:n,colorBoxPlace:r}))}catch{}}function gl(e,t,n,r=D()){e.view[t]=n,hl(e.view,r)}function _l(e,t){if(typeof t!=`object`||!t)return;let{docked:n,side:r,offset:i,x:a,y:o}=t,s=po[e].find(e=>e===r);if(n===!0&&s&&vl(i)&&i>=0)return{docked:n,side:s,offset:i};if(n===!1&&vl(a)&&vl(o))return{docked:n,x:a,y:o}}function vl(e){return Number.isInteger(e)}function O(e){return e.element?.drawingContext??e}var yl=2,bl=10,xl=55,Sl=class{constructor(){this.dots=[]}onPointerDown(e,t,n,r){n.context&&(n.context.fillStyle=r.stroke.value),this.currentPosition={x:e,y:t},this.dots=[],this.spray(n),this.intervalHandle=setInterval(()=>this.spray(n),xl)}spray(e){let{airbrushSize:t,context:n}=O(e);if(this.currentPosition&&n){let{x:e,y:r}=this.currentPosition,i=function(e){let t=Math.max(yl,Math.floor(e/2)),n=[];for(let e=-t;e<=t;e++)for(let r=-t;r<=t;r++)r*r+e*e<=t*t&&n.push({x:r,y:e});return n}(t);for(let t=0;t<bl;t++){let t=i[Math.floor(Math.random()*i.length)];n.fillRect(e+t.x,r+t.y,1,1),this.dots.push({x:e+t.x,y:r+t.y,width:1,height:1})}}}getStepBox(){return this.dots}onPointerMove(e,t,n){this.intervalHandle!==void 0&&(this.currentPosition={x:e,y:t},this.spray(n))}onPointerUp(){return this.stop(),!0}stop(){this.intervalHandle!==void 0&&(clearInterval(this.intervalHandle),this.intervalHandle=this.currentPosition=void 0)}onCancel(){return this.stop(),!1}};function k(e){e?.dispatchEvent(new CustomEvent(`drawing-context-changed`,{detail:{...e.drawingContext},bubbles:!0,composed:!0}))}var Cl=class{onPointerDown(e,t,n,r,i){this.onPointerMove(e,t,n,r,i)}onPointerMove(e,t,n,r,i){n.context&&(n.previewColor=this.pickColor(e,t,n,i),k(n.element))}onPointerUp(e,t,n,r,i){n.context&&(n.previewColor=null,n.colors[r.stroke.key]=this.pickColor(e,t,n,i),n.previousEditingTool&&(n.tool=n.previousEditingTool),k(n.element))}onDragCancel(e,t,n=!1){return n?this.onCancel(e):(this.onCancel(e),e.tool.instance===this&&(e.history?.loseLastStep(),e.tool=e.previousEditingTool,k(e.element)),!0)}onCancel(e){return e.previewColor!==null&&(e.previewColor=null,k(e.element)),!1}pickColor(e,t,n,r){let{context:i,magnifierSize:a}=n,o=r??{x:e*a,y:t*a};if(!i||!function(e,t,n,r){let{canvas:i,element:a}=r,o=a?.viewSize;if(!i||!o)return!0;let s=Es(r),c=n.x+3-s.x,l=n.y+3-s.y;return e>=0&&e<i.width&&t>=0&&t<i.height&&c>=0&&c<o.width&&l>=0&&l<o.height}(e,t,o,n))return`rgb(255 255 255)`;let[s,c,l]=i.getImageData(e,t,1,1).data;return`rgb(${s} ${c} ${l})`}},wl={primary:`#000000`,secondary:`#FFFFFF`},Tl=`#000000.#808080.#800000.#808000.#008000.#008080.#000080.#800080.#808040.#004040.#0080FF.#004080.#4000FF.#804000.#FFFFFF.#C0C0C0.#FF0000.#FFFF00.#00FF00.#00FFFF.#0000FF.#FF00FF.#FFFF80.#00FF80.#80FFFF.#8080FF.#FF0080.#FF8040`.split(`.`),El=`#FF8080.#FFFF80.#80FF80.#00FF80.#80FFFF.#0080FF.#FF80C0.#FF80FF.#FF0000.#FFFF00.#80FF00.#00FF40.#00FFFF.#0080C0.#8080C0.#FF00FF.#804040.#FF8040.#00FF00.#008080.#004080.#8080FF.#800040.#FF0080.#800000.#FF8000.#008000.#008040.#0000FF.#0000A0.#800080.#8000FF.#400000.#804000.#004000.#004040.#000080.#000040.#400040.#400080.#000000.#808000.#808040.#808080.#408080.#C0C0C0.#400040.#FFFFFF`.split(`.`),eu=Array.from({length:16},()=>`#FFFFFF`),tu=/^rgb\((\d+)[ ,]+(\d+)[ ,]+(\d+)\)$/;function nu(e){if(e.startsWith(`#`))return{r:parseInt(e.slice(1,3),16),g:parseInt(e.slice(3,5),16),b:parseInt(e.slice(5,7),16)};let t=tu.exec(e);if(!t)throw Error(`Unknown color format.`);return{r:Number(t[1]),g:Number(t[2]),b:Number(t[3])}}var ru=`#000000.#090909.#121212.#1B1B1B.#252525.#2E2E2E.#373737.#3F3F3F.#494949.#525252.#5C5C5C.#656565.#6E6E6E.#777777.#FFFFFF.#FAFAFA.#F2F2F2.#D4D4D4.#C9C9C9.#BFBFBF.#B6B6B6.#9F9F9F.#808080.#ADADAD.#A4A4A4.#9B9B9B.#929292.#898989`.split(`.`),iu=[[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]],au={16:[`.###.###`,`##.###.#`,`.###.###`,`##.###.#`,`.###.###`,`##.###.#`,`.###.###`,`##.###.#`],48:[`..#...#.`,`#...#...`,`..#...#.`,`#...#...`,`..#...#.`,`#...#...`,`..#...#.`,`#...#...`]};function ou({r:e,g:t,b:n}){return Math.floor((Math.floor((e+2*t+n)/4)+1)/4)}function su(e,t,n){let r=cu(t),i=cu(n),a=au[e];return a?a[i][r]===`#`:iu[i][r]>=e}function cu(e){return(e%8+8)%8}function lu({r:e,g:t,b:n}){return(30*e+59*t+11*n)/100}function uu({r:e,g:t,b:n}){return e+2*t+n>=508}function du(e){for(let t=0;t<e.length;t+=4){let n=uu({r:e[t],g:e[t+1],b:e[t+2]})?255:0;e[t]=e[t+1]=e[t+2]=n}}function fu(e,t,{blackAndWhite:n}){if(!n||t!==1)return e;let r=mu(e);return r?uu(r)?`#FFFFFF`:`#000000`:e}var pu=/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i;function mu(e){let t=pu.exec(e);if(t){let[e,n,r]=t.slice(1).map(e=>Number.parseInt(e,16));return{r:e,g:n,b:r}}let n=tu.exec(e);if(n){let[e,t,r]=n.slice(1).map(Number);return{r:e,g:t,b:r}}}function hu(e,t){let n=mu(e),r=mu(t);return!!n&&!!r&&n.r===r.r&&n.g===r.g&&n.b===r.b}function gu(e,{blackAndWhite:t}){let n=mu(e)??{r:0,g:0,b:0};if(!t)return()=>n;let r=ou(n);return(e,t)=>su(r,e,t)?_u:vu}var _u={r:0,g:0,b:0},vu={r:255,g:255,b:255};function yu(e,t,{r:n,g:r,b:i}){for(let a=0;a<e.length;a+=4)e[a+3]>=128&&t.set([n,r,i,255],a)}function A(e){e?.clearRect(0,0,e.canvas.width,e.canvas.height)}function bu(e,t){let n=t.x-e.x,r=t.y-e.y,i=Math.min(Math.abs(n),Math.abs(r)),a=Math.max(Math.abs(n),Math.abs(r));if((i+a)*(i+a)<2*a*a)return Math.abs(n)>Math.abs(r)?{x:t.x,y:e.y}:{x:e.x,y:t.y};let o=Math.floor((i+a)/2);return{x:e.x+Math.sign(n)*o,y:e.y+Math.sign(r)*o}}function xu(e,t,n,r=!1){n?.dispatchEvent(new CustomEvent(`coordinate`,{detail:{x:e.x,y:e.y},bubbles:!0,composed:!0})),Su(wu(t.x-e.x,r),wu(t.y-e.y,r),n)}function Su(e,t,n){n?.dispatchEvent(new CustomEvent(`area`,{detail:{width:e,height:t},bubbles:!0,composed:!0}))}function Cu(e){e?.dispatchEvent(new CustomEvent(`area`,{bubbles:!0,composed:!0}))}function wu(e,t){let n=Math.abs(e)+1;return t&&e<0?-n:n}function Tu(e,t){let[n,r]=e.y<t.y||e.y===t.y&&e.x<=t.x?[e,t]:[t,e],i=Math.abs(r.x-n.x),a=r.y-n.y,o=Math.sign(r.x-n.x),s=Math.max(i,a),c=[];for(let e=0;e<=s;e++)c.push(i>=a?{x:n.x+o*e,y:n.y+Eu(a*e,s)}:{x:n.x+o*Eu(i*e,s),y:n.y+e});return c}function Eu(e,t){return t===0?0:-Math.floor((t-2*e)/(2*t))}function ed(e,t=`nonzero`){let n=new Map;return e.forEach((t,r)=>{let i=e[(r+1)%e.length],a=Math.sign(i.y-t.y);(function(e,t){let[n,r]=e.y<t.y?[e,t]:[t,e],i=r.x-n.x,a=r.y-n.y,o=Math.abs(i)<=a;return Array.from({length:a},(e,t)=>{if(o)return n.x+Math.floor((2*t*i+a)/(2*a));if(t===0)return n.x;let r=Math.ceil((2*t+1)*Math.abs(i)/(2*a))-1;return n.x+Math.sign(i)*r})})(t,i).forEach((e,r)=>{let o=Math.min(t.y,i.y)+r,s=n.get(o)??[];s.push({x:e,direction:a}),n.set(o,s)})}),[...n].flatMap(([e,n])=>{let r=[...n].sort((e,t)=>e.x-t.x),i=0;return r.flatMap(({x:n,direction:a},o)=>{i+=a;let s=(o+1<r.length?r[o+1].x:n)-n;return(t===`evenodd`?i%2!=0:i!==0)&&s>0?[{x:n,y:e,width:s,height:1}]:[]})})}var td=5,nd=16,rd=[11.25,33.75,56.25,78.75],id=[7,8],ad=[11,12];function od(e,t,n=!1){let r=n?[...e,...e.slice(0,1)]:e,i=r.filter(({x:e,y:t},n)=>n===0||e!==r[n-1].x||t!==r[n-1].y);return i.length===0?[]:ed(function(e,t){if(e.length===1)return t.map(t=>sd(e[0],t));let n=e.slice(1).map((t,n)=>{let r=e[n],i=t.x-r.x,a=t.y-r.y;return{from:r,to:t,dx:i,dy:a,corner:ld(i,a)}}),r=(e,n,r)=>r.map(r=>sd(e,t[(n+r+nd)%nd])),i=(e,t)=>n.flatMap(({from:i,to:a,dx:o,dy:s,corner:c},l)=>{let u=[...r(i,c+e,[0]),...r(a,c+e,[0])],d=l+1<n.length?n[l+1]:void 0,f=!d||o*d.dy-s*d.dx>=0;if(!d||f!==t)return u;let p=(d.corner-c+nd)%nd,m=f?cd(p-1):cd(p&&nd-p-1).map(e=>-e);return[...u,...r(a,c+e,m)]}),a=n[0],o=n[n.length-1],s=nd/2,c=cd(7);return[...i(0,!0),...r(o.to,o.corner,c),...i(s,!1).reverse(),...r(a.from,a.corner+s,c)]}(i,function(e){if(e<=td){let t=e>>1,n=e-t;return[{x:n,y:n},{x:-t,y:n},{x:-t,y:-t},{x:n,y:-t}].flatMap(e=>Array(nd/4).fill(e))}let t=rd.map(t=>{let n=t*Math.PI/180;return{x:Math.floor(e/2*Math.cos(n)+.5),y:Math.floor(e/2*Math.sin(n)+.5)}}),n=[...t].reverse(),r=e-2*t[0].x;return[...t,...n.map(({x:e,y:t})=>({x:-e,y:t})),...t.map(({x:e,y:t})=>({x:-e,y:-t})),...n.map(({x:e,y:t})=>({x:e,y:-t}))].map(({x:e,y:t},n)=>({x:id.includes(n)?e-r:e,y:ad.includes(n)?t-r:t}))}(t)))}function sd(e,t){return{x:e.x+t.x,y:e.y+t.y}}function cd(e){return Array.from({length:Math.max(e,0)},(e,t)=>t+1)}function ld(e,t){if(t<0||t===0&&e<0)return(ld(-e,-t)+nd/2)%nd;let n=Math.abs(e),r=[2*t>n,t>=n,t>=2*n].filter(Boolean).length;return e>=0?12+r:3-r}var ud=2;function dd(e,t){return pd(e,t,!0)}function fd(e,t){return pd(e,t,!1)}function pd(e,t,n){if(t>1)return od(e,t,n);let r=n?[...e,...e.slice(0,1)]:e;return r.slice(1).flatMap((e,t)=>Tu(r[t],e).map(e=>({...e,width:1,height:1})))}function md(e){let t=e.map(({y:e})=>e),n=[];for(let r=Math.min(...t);r<=Math.max(...t);r++){let t=hd(e,r);for(let e=0;e+1<t.length;e+=2){let i=Math.floor(t[e])+1,a=Math.ceil(t[e+1])-1;i<=a&&n.push({x:i,y:r,width:a-i+1,height:1})}}return n}function hd(e,t){let n=[];return e.forEach((r,i)=>{let a=e[(i+1)%e.length];r.y<=t!=a.y<=t&&n.push(r.x+(a.x-r.x)*(t-r.y)/(a.y-r.y))}),n.sort((e,t)=>e-t)}function gd(e,t){return e?t?`leave-on-screen`:`close-first`:`nothing`}function _d(e){return O(e).element?.isPointerOverPicture??!1}var vd=class{constructor(){this.isOver=!1,this.isOverBeforeMenu=!1,this.isMenuBarActive=!1}get isOverPicture(){return this.isMenuBarActive?this.isOverBeforeMenu:this.isOver}move(e){this.isOver=e}setMenuBarActive(e){e&&!this.isMenuBarActive&&(this.isOverBeforeMenu=this.isOver),this.isMenuBarActive=e}},yd=500,bd=2,xd=2;function Sd(e,t,n=1){return{x:e*n,y:t*n}}var Cd=class{constructor(e=()=>Date.now()){this.now=e,this.corners=[],this.isSettingCorner=!1,this.hasDrawnOnPress=!1,this.hasWiped=!1,this.hasHiddenHeldSides=!1,this.hasHiddenSides=!1,this.isAfterEscape=!1,this.ignoresNextPress=!1}onPointerHover(e,t,n,r,i){if(e===void 0||t===void 0)return;let a=i??Sd(e,t,n?.magnifierSize);(a.x!==this.pointer?.x||a.y!==this.pointer.y)&&(this.ignoresNextPress=!1),this.pointer=a}onWindowChange(){this.ignoresNextPress=!1}onPointerDown(e,t,n,r,i=Sd(e,t,n.magnifierSize)){let a={screenPosition:i,time:this.now(),button:r.stroke.key},o=this.lastPress?.button===a.button&&a.time-this.lastPress.time<=yd&&wd(a.screenPosition,this.lastPress.screenPosition,bd);this.lastPress=a,this.pointer=i;let s=this.hasWiped;this.hasWiped=!1;let c=this.isAfterEscape;this.isAfterEscape=!1;let l=this.ignoresNextPress;if(this.ignoresNextPress=!1,l||c&&o||this.dropsFirstSide(r,n))return;let{history:u}=n;this.hasHiddenHeldSides||=u?.hideHeldPixels()??!1,this.hasDrawnOnPress=!this.hasHiddenHeldSides&&(u?.hideLeftPixels()??!1),this.hasDrawnOnPress?(this.hasWiped=!0,this.hasHiddenSides=!0):s&&o||(this.corners.length>0&&o?this.hasDrawnOnPress=this.close(n):(this.corners.length===0&&(this.corners=[{x:e,y:t}]),this.color=r,this.isSettingCorner=!0,this.drawPreview(n,this.getCorner(e,t,n))))}onPointerMove(e,t,n){this.isSettingCorner&&this.drawPreview(n,this.getCorner(e,t,n))}onPointerUp(e,t,n,r,i=Sd(e,t,n.magnifierSize)){if(this.pointer=i,!this.isSettingCorner)return this.hasHiddenSides&&(this.hasHiddenSides=!1,n.history?.wipeLeftPixels()),this.hasDrawnOnPress;this.isSettingCorner=!1;let a=this.getCorner(e,t,n);this.corners.push(a);let o=xd*n.lineWidth;if(wd(a,this.corners[0],o)){if(this.corners.length>2)return this.close(n);let e=this.corners[0].x===a.x&&this.corners[0].y===a.y;return e&&this.wipeHiddenSides(n),this.end(n),e}return this.drawPreview(n),!1}isOpen(){return this.corners.length>0}onFinish(e){return this.close(e)}keepsDrawingOnDrop(){return this.isOpen()}onDropAnswer(e){this.leaveOnScreen(e)}onDropUnreadable(e){let{color:t}=this;this.wipeHiddenSides(e);let n=this.end(e),{context:r,lineWidth:i}=e;return!r||!t||n.length<2?!1:(r.fillStyle=Ed(t,e),ef(r,Td(n,i)),!0)}onUndo(e){if(!this.isOpen())return!1;let t=gd(e.history?.canUndo()??!1,_d(e));return t===`nothing`?!0:t===`leave-on-screen`?(this.leaveOnScreen(e),!1):!this.close(e)||(e.history?.commit(),!1)}onRepeat(e){if(!this.isOpen())return this.isAfterEscape=!1,!0;let t=gd(e.history?.canRedo()??!1,_d(e));return t===`leave-on-screen`&&this.leaveOnScreen(e),t!==`close-first`}keepsDragOnEscape(){return this.hasDrawnOnPress&&!this.hasHiddenSides}onDragCancel(e,t){return this.dragCancelCause=t,!1}onCancel(e){let t=this.dragCancelCause;this.dragCancelCause=void 0;let n=t===`escape`?this.lastPress:void 0,r=this.ignoresNextPress;this.hasHiddenSides&&(this.hasHiddenSides=!1,this.hasDrawnOnPress=!1,e.history?.keepLeftPixels());let i=this.end(e);return this.lastPress=n,this.isAfterEscape=n!==void 0,this.ignoresNextPress=t===void 0&&(i.length>0||r),i.length>0}getCorner(e,t,{shiftKey:n}){let r={x:e,y:t},i=this.corners[this.corners.length-1];return n&&i?bu(i,r):r}drawPreview(e,t){let{previewContext:n,canvas:r,element:i,lineWidth:a}=e;if(!n||!r||!this.color)return;let o=t?[...this.corners,t]:this.corners,s=o.map(({x:e})=>e),c=o.map(({y:e})=>e);Su(Math.max(...s)-Math.min(...s)+2*a,Math.max(...c)-Math.min(...c)+2*a,i),A(n),n.fillStyle=Ed(this.color,e),ef(n,Td(o,a))}end(e){let t=this.forget(e);return A(e.previewContext),t}leaveOnScreen(e){let{color:t}=this;this.wipeHiddenSides(e);let n=this.end(e),{history:r,lineWidth:i}=e;if(!t||!r)return;let a=Td(n,i);r.leavePixels(a,Ed(t,e))}forget({element:e,history:t}){this.hasHiddenHeldSides&&t?.keepLeftPixels(),this.hasHiddenHeldSides=!1;let{corners:n}=this;return this.corners=[],this.color=void 0,this.lastPress=void 0,this.isAfterEscape=!1,this.ignoresNextPress=!1,this.isSettingCorner=!1,n.length>0&&(Cu(e),k(e)),n}wipeHiddenSides({history:e}){this.hasHiddenHeldSides&&e?.wipeLeftPixels()}dropsFirstSide(e,t){let n=e.stroke.key!==this.color?.stroke.key;return!this.hasHiddenHeldSides||this.corners.length!==2||!n?!1:(this.wipeHiddenSides(t),this.end(t),this.hasDrawnOnPress=!1,!0)}close(e){let{color:t}=this;this.corners.length>=2&&this.wipeHiddenSides(e);let n=this.end(e),{context:r,canvas:i,fillStyle:a,lineWidth:o}=e;return!r||!i||!t||n.length<2?!1:(a.stroke?(a.fill&&(r.fillStyle=t.fill.value,ef(r,md(n))),r.fillStyle=fu(t.stroke.value,o,e),ef(r,dd(n,o))):(r.fillStyle=t.fill.value,ef(r,[...md(n),...dd(n,ud)])),!0)}};function wd(e,t,n){return Math.abs(e.x-t.x)<=n&&Math.abs(e.y-t.y)<=n}function Td(e,t){let n=e.at(-1);if(t!==1||!n)return fd(e,t);let r=fd(e.slice(-2),t).filter(({x:e,y:t})=>e!==n.x||t!==n.y);return[...fd(e.slice(0,-1),t),...r]}function Ed(e,t){return fu(t.fillStyle.stroke?e.stroke.value:t.colors.primary,t.lineWidth,t)}function ef(e,t){for(let{x:n,y:r,width:i,height:a}of t)e.fillRect(n,r,i,a)}var tf=2;function nf(e,t,n,r=1/0){if(n>1)return of(e,t,n,r).map(({outline:e})=>e);let i=lf(e,t,r);return i.map((e,t)=>{let n=uf(i,t);return n?[{left:e.left,right:n.left-1},{left:n.right+1,right:e.right}]:[e]})}function rf(e,t,n,r=1/0){if(n>1)return of(e,t,n,r).map(({interior:e})=>e);let i=lf(e,t,r);return i.map((e,t)=>{let n=uf(i,t);return n?[n]:[]})}function af(e,t,n=1/0){return of(e,t,tf,n).map(({outline:e,interior:t})=>{let n=[...e,...t];return n.length?[{left:Math.min(...n.map(({left:e})=>e)),right:Math.max(...n.map(({right:e})=>e))}]:[]})}function of(e,t,n,r){let i=function(e,t,n){return n>0?cf(e,t,n):e>0&&t>0?Array(t).fill({left:0,right:e-1}):[]}(e-2*n,t-2*n,r-2*n);return cf(e,t,r).map((e,t)=>{let r=i[t-n];if(!e)return{outline:[],interior:[]};if(!r)return{outline:[e],interior:[]};let a=r.left+n,o=r.right+n;return{outline:[{left:e.left,right:a-1},{left:Math.min(e.right,o)+1,right:Math.max(e.right,o)}].filter(sf),interior:[{left:a,right:Math.min(e.right,o)}].filter(sf)}})}function sf({left:e,right:t}){return e<=t}function cf(e,t,n){if(e<2||t<2)return[];let r=Math.min(e,n),i=Math.min(t,n),a=Math.floor((r-1)/2),o=Math.floor((i-1)/2),s=df(a,o),c=i%2==1,l=a>0&&s[o]===0,u=l&&r%2==1,d=s;u?d=function(e,t){let n=e.filter(t=>t===e[0]).length,r=t?n:Math.ceil(n/2);return e.map((e,t)=>t<r?e:e-1)}(s,c):c&&(d=function(e){let t=[...e];for(let n=1;n<e.length;n++){let r=(e[n+1]??-1)+1;if(e[n]>r){t[n]=r;break}}return t}(s));let f=function(e,t,n,r){let i=n[0],a=n.length-1,o=[];for(let s=0;s<t;s++){let c=s>a,l=Math.max(c?s-(t-1-a):a-s,0),u=c?r:n,d=i-n[l],f=e-1-i+u[l];o.push(d<=f?{left:d,right:f}:void 0)}return o}(e,t,s,d);return u?f[0]=void 0:l&&c&&(f[t-1]=void 0),f}function lf(e,t,n){if(e<2||t<2)return[];let r=Math.floor((Math.min(e,n)-1)/2),i=Math.floor((Math.min(t,n)-1)/2),a=df(r,i),o=[];for(let n=0;n<t;n++){let s=r-a[Math.max(n<=i?i-n:n-(t-1-i),0)];o.push({left:s,right:e-1-s})}return o}function uf(e,t){let n=e[t-1],r=e[t+1];if(!n||!r)return;let i=Math.max(e[t].left+1,n.left,r.left),a=Math.min(e[t].right-1,n.right,r.right);return i<=a?{left:i,right:a}:void 0}function df(e,t){let n=e>t,r=function(e,t){let n=e*e,r=t*t,i=0,a=t,o=[[i,a]],s=4*r-4*n*t+n;for(;a>0&&i<e&&r*i<n*a;){if(s<0){if(r*(i+1)>=n*a&&ff(n,r,i+1,a)>=0)break;s+=4*r*(2*i+3)}else s+=4*(r*(2*i+3)+n*(2-2*a)),a--;i++,o.push([i,a])}for(s=ff(n,r,i,a);a>0;)s<0?(s+=4*(r*(2*i+2)+n*(3-2*a)),i++):s+=4*n*(3-2*a),a--,o.push([i,a]);return o.push([e,0]),o}(Math.min(e,t),Math.max(e,t)),i=Array(t+1).fill(0);for(let e of r){let[t,r]=n?[e[1],e[0]]:e;i[r]=Math.max(i[r],t)}for(let e=t-1;e>=0;e--)i[e]=Math.max(i[e],i[e+1]);return i}function ff(e,t,n,r){return 4*t*(n*n+n)+t+4*e*(r-1)*(r-1)-4*e*t}var pf=10;function mf(e,{x:t,y:n}){return e.map(e=>({...e,x:e.x+t,y:e.y+n}))}function hf(e){return e===1?[{left:0,right:0}]:e===6?[2,1,0,0,1,2].map(e=>({left:e,right:5-e})):nf(e,e,1).map(e=>({left:e[0].left,right:e[e.length-1].right}))}function gf(e,t,n){let r=Math.floor(pf*e.y*Math.abs(t)/n);return pf*e.x-Math.sign(t)*r}function _f(e,t,{left:n,right:r}){let i=[r,{x:r.x+e,y:r.y+t},{x:n.x+e,y:n.y+t},n],a=Math.min(n.y,r.y),o=Math.max(n.y,r.y)+t,s=[];for(let e=a;e<o;e++){let t=i.flatMap((t,n)=>vf(t,i[(n+1)%i.length],e)),n=Math.min(...t)+1,r=Math.max(...t);n<=r&&s.push({x:n,y:e,width:r-n+1,height:1})}return s}function vf(e,t,n){if(n<Math.min(e.y,t.y)||n>Math.max(e.y,t.y))return[];if(e.y===t.y)return[e.x-1,t.x-1];let r=Math.sign(t.y-e.y),i=r*(t.x-e.x)*(n-e.y),a=r*(t.y-e.y);return[e.x+Math.floor((2*i-a)/(2*a))]}function yf(e,t,n){let r=Math.sign(t.x-e.x),i=r*(n-e.x)*(t.y-e.y),a=r*(t.x-e.x);return e.y+Math.floor((2*i-a)/(2*a))+1}function bf(e,t,n){return n>1?function(e,t,n){let[r,i]=e.y<t.y||e.y===t.y&&e.x<=t.x?[e,t]:[t,e],a=function(e){let t=e>>1;return hf(e).map(({left:e,right:n},r)=>({x:e-t,y:r-t,width:n-e+1,height:1}))}(n);return[...mf(a,r),...mf(function(e,t,n){if(e===0&&t===0)return[];let r=function(e,t,n){let r=function(e){return hf(e+1)}(n);if(t===0)return{left:{x:r[n].left,y:n},right:{x:r[0].right,y:0}};let i=(n,i)=>{let a=r.map((r,a)=>i*gf({x:r[n],y:a},e,t)),o=a.findIndex((e,t)=>t+1<a.length&&a[t+1]<e),s=o<0?a:a.slice(0,o+1),c=s.indexOf(Math.max(...s));return{x:r[c][n],y:c}};return{left:i(`left`,-1),right:i(`right`,1)}}(e,t,n),i=n>>1;return mf(Math.abs(e)>t?function(e,t,n,r){let i=Math.abs(e),a=e<0,o=({x:e,y:t})=>a?{x:n-e,y:t}:{x:e,y:t},[s,c]=a?[o(r.left),o(r.right)]:[r.right,r.left],l=e=>{let n=Math.max(0,Math.min(i,e)),r=Math.floor((2*t*n+i)/(2*i));return t>0&&n>0?Math.max(r,1):r},u=[];for(let e=c.x+1;e<=i+s.x;e++){let t=e>s.x?s.y+l(e-s.x):yf(s,c,e),r=c.y-1+l(e-c.x);u.push({x:a?n-e:e-1,y:t,width:1,height:r-t+1})}return u}(e,t,n,r):_f(e,t,r),{x:-i,y:-i})}(i.x-r.x,i.y-r.y,n),r),...mf(a,i)]}(e,t,n):Tu(e,t).map(e=>({...e,width:1,height:1}))}function xf(e,t){for(let n of e)t.fillRect(n.x,n.y,n.width,n.height)}var Sf=class{constructor(e){this.picture=e,this.box={x:0,y:0,width:0,height:0},this.marks=new Uint8Array}get size(){return this.marks.length}mark(e,t){let n=Cf(e),{width:r,height:i}=this.picture,a=n.x>=0&&n.y>=0&&n.x+n.width<=r&&n.y+n.height<=i,o=a?e:e.flatMap(e=>this.clip(e)),s=a?n:Cf(o);if(!(s.width<=0)){this.include(s.x,s.y,s.x+s.width,s.y+s.height);for(let e of o)this.markPart(e,t)}}markPart(e,t){let{x:n,y:r,width:i}=this.box;for(let a=e.y;a<e.y+e.height;a++){let o=(a-r)*i-n;for(let n=e.x;n<e.x+e.width;n++)this.marks[o+n]=Math.max(this.marks[o+n],t)}}clip(e){let t=Math.max(0,e.x),n=Math.max(0,e.y),r=Math.min(this.picture.width,e.x+e.width),i=Math.min(this.picture.height,e.y+e.height);return r>t&&i>n?[{x:t,y:n,width:r-t,height:i-n}]:[]}getRuns(e){let t=[],{x:n,y:r,width:i,height:a}=this.box;for(let o=0;o<a;o++){let a=-1;for(let s=0;s<=i;s++){let c=s<i&&this.marks[o*i+s]===e;c&&a<0?a=s:!c&&a>=0&&(t.push({x:n+a,y:r+o,width:s-a,height:1}),a=-1)}}return t}include(e,t,n,r){let{x:i,y:a,width:o,height:s}=this.box,c=o===0;if(!c&&e>=i&&t>=a&&n<=i+o&&r<=a+s)return;let[l,u]=c?[e,n]:wf(i,i+o,e,n,this.picture.width),[d,f]=c?[t,r]:wf(a,a+s,t,r,this.picture.height),p={x:l,y:d,width:u-l,height:f-d},m=new Uint8Array(p.width*p.height);for(let e=0;e<s;e++){let t=e*o;m.set(this.marks.subarray(t,t+o),(a+e-p.y)*p.width+i-p.x)}this.box=p,this.marks=m}};function Cf(e){let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let a of e)t=Math.min(t,a.x),n=Math.min(n,a.y),r=Math.max(r,a.x+a.width),i=Math.max(i,a.y+a.height);return e.length>0?{x:t,y:n,width:r-t,height:i-n}:{x:0,y:0,width:0,height:0}}function wf(e,t,n,r,i){let a=Math.ceil((t-e)/2);return[n<e?Math.max(0,Math.min(n,e-a)):e,r>t?Math.min(i,Math.max(r,t+a)):t]}var Tf=class{clear(){this.box=void 0}add(e,t,n){let{box:r}=this,i=e-n,a=t-n,o=e+n,s=t+n;this.box=r?{left:Math.min(r.left,i),top:Math.min(r.top,a),right:Math.max(r.right,o),bottom:Math.max(r.bottom,s)}:{left:i,top:a,right:o,bottom:s}}get(){let{box:e}=this;return e&&{x:e.left,y:e.top,width:e.right-e.left+1,height:e.bottom-e.top+1}}},Ef=class{constructor(){this.isLockedByShift=!1,this.from={x:0,y:0},this.to={x:0,y:0},this.pointer={x:0,y:0},this.stepBox=new Tf}onPointerDown(e,t,n,r){this.color=r,this.from=this.to=this.pointer={x:e,y:t},this.lock=void 0,this.stepBox.clear(),this.draw(n)}getStepBox(){return this.stepBox.get()}onPointerMove(e,t,n){e!==this.pointer.x||t!==this.pointer.y?(this.pointer={x:e,y:t},this.from=this.to,this.to=this.getTarget(this.pointer,n)):n.shiftKey||(this.lock=void 0),this.draw(n)}onPointerUp(){return!0}paint(e,t,{context:n}){n&&(n.fillStyle=t.stroke.value,xf(e,n))}getTarget(e,{shiftKey:t}){return!this.isLockedByShift||!t?(this.lock=void 0,e):(this.lock??=function(e,t){let n=t.x-e.x,r=t.y-e.y;return r===0?`horizontal`:n===0?`vertical`:n>0==r>0?`falling`:`rising`}(this.to,e),function(e,t,n){let r=n.x-t.x,i=n.y-t.y,a=Math.min(Math.abs(r),Math.abs(i));switch(e){case`horizontal`:return{x:n.x,y:t.y};case`vertical`:return{x:t.x,y:n.y};case`falling`:return r<0&&i<0?{x:t.x-a,y:t.y-a}:{x:t.x+a,y:t.y+a};case`rising`:return r<0&&i>0?{x:t.x-a,y:t.y+a}:{x:t.x+a,y:t.y-a}}}(this.lock,this.to,e))}draw(e){let t=this.getStepBoxMargin(e);this.stepBox.add(this.to.x,this.to.y,t),this.color&&this.paint(this.getStroke(this.from,this.to,e),this.color,e)}},ep=1,tp=2,np=class extends Ef{constructor(...e){super(...e),this.isLockedByShift=!0}onPointerDown(e,t,n,r){this.forgetStroke(),this.history=n.history??void 0,super.onPointerDown(e,t,n,r)}onPointerUp(){let e=this.mask?.getRuns(ep)??[],{history:t}=this;return this.forgetStroke(),t?.keepShownPixels(e),super.onPointerUp()}onDragCancel(){return this.forgetStroke(),!1}forgetStroke(){this.mask=void 0,this.history=void 0}getStepBoxMargin({pencilSize:e}){return 2*e}getStroke(e,t,{pencilSize:n,canvas:r}){let i=bf(e,t,n);return n>1&&r&&(this.mask??=new Sf(r),this.mask.mark(i,ep),this.mask.mark(bf(e,t,1),tp)),i}paint(e,{stroke:t},n){let{context:r,pencilSize:i}=n;r&&(r.fillStyle=fu(t.value,i,n),xf(e,r))}};function rp({data:e,width:t,height:n},r,i,{r:a,g:o,b:s}){if(r<0||i<0||r>=t||i>=n)return;let c=new Uint32Array(e.buffer,e.byteOffset,t*n),[l]=new Uint32Array(new Uint8Array([a,o,s,255]).buffer),u=i*t+r,d=c[u];if(d===l)return;let f=[u];for(let e=f.pop();e!==void 0;e=f.pop()){if(c[e]!==d)continue;let n=e-e%t,r=n+t-1,i=e;for(;i>n&&c[i-1]===d;)i--;let a=e;for(;a<r&&c[a+1]===d;)a++;c.fill(l,i,a+1),n>0&&f.push(...ip(c,d,i-t,a-t)),r+1<c.length&&f.push(...ip(c,d,i+t,a+t))}}function ip(e,t,n,r){let i=[];for(let a=n;a<=r;a++)e[a]===t&&(a===n||e[a-1]!==t)&&i.push(a);return i}function ap({data:e,width:t,height:n},r,i,a){let o=new Uint8ClampedArray(e),s=4*(i*t+r),c={r:e[s]^1,g:e[s+1],b:e[s+2]};rp({data:o,width:t,height:n},r,i,c);for(let n=0;n<e.length;n+=4)if(o[n]!==e[n]){let r=n/4,{r:i,g:o,b:s}=a(r%t,Math.floor(r/t));e[n]=i,e[n+1]=o,e[n+2]=s}}var op=class{onPointerDown(e,t,n,r){let{canvas:i,context:a,blackAndWhite:o}=n;if(i&&a){let s=a.getImageData(0,0,i.width,i.height);o?ap(s,e,t,gu(r.stroke.value,n)):rp(s,e,t,nu(r.stroke.value)),a.putImageData(s,0,0)}}onPointerUp(){return!0}};function sp(e,t,{type:n,size:r}){if(n===`circle`||r===1)return bf(e,t,r);let i=function(e,t){let n=-(t>>1),r=n+t;switch(e){case`square`:return[{x:n,y:n},{x:r,y:n},{x:r,y:r},{x:n,y:r}];case`forward-diagonal`:return[{x:r-1,y:n},{x:r,y:n},{x:n,y:r},{x:n-1,y:r}];case`backward-diagonal`:return[{x:n,y:n},{x:n+1,y:n},{x:r+1,y:r},{x:r,y:r}];default:throw Error(`Unknown brush type.`)}}(n,r);return ed(function(e){let t=[...e].sort((e,t)=>e.x-t.x||e.y-t.y);return[...cp(t),...cp([...t].reverse())]}([e,t].flatMap(({x:e,y:t})=>i.map(n=>({x:e+n.x,y:t+n.y})))))}function cp(e){let t=[];for(let n of e){for(;t.length>=2&&!lp(t[t.length-2],t[t.length-1],n);)t.pop();t.push(n)}return t.slice(0,-1)}function lp(e,t,n){return(t.x-e.x)*(n.y-e.y)-(t.y-e.y)*(n.x-e.x)>0}var up=class extends Ef{getStepBoxMargin({brush:e}){return 2*e.size}keepsMarkInMenuMode(){return!0}onPointerHover(e,t,n,r){let{canvas:i,previewContext:a}=n;if(i&&a){A(a),a.fillStyle=r.stroke.value;let i={x:e,y:t};xf(this.getStroke(i,i,n),a)}}getStroke(e,t,{brush:n}){return sp(e,t,n)}};function dp(e,t=1){let n=e.map(({x:e})=>e),r=e.map(({y:e})=>e),i=Math.min(...n)-t,a=Math.min(...r)-t;return{x:i,y:a,width:Math.max(...n)+1+t-i,height:Math.max(...r)+1+t-a}}var fp=1/3;function pp(e,t,n,r){let[i=e,a=i]=n,o=n.length>0?mp([e,i,a,t]):[e,t];return r>1?od(o,r):o.slice(1).flatMap((e,t)=>Tu(o[t],e).filter(({x:t,y:n})=>t!==e.x||n!==e.y).map(e=>({...e,width:1,height:1})))}function mp(e){if(hp(e))return[vp(e[0]),vp(e[3])];let[t,n]=gp(e);return[...mp(t).slice(0,-1),...mp(n)]}function hp([e,t,n,r]){return Math.max(Math.abs(e.x-2*t.x+n.x),Math.abs(e.y-2*t.y+n.y),Math.abs(t.x-2*n.x+r.x),Math.abs(t.y-2*n.y+r.y))<=2*fp}function gp([e,t,n,r]){let i=_p(e,t),a=_p(t,n),o=_p(n,r),s=_p(i,a),c=_p(a,o),l=_p(s,c);return[[e,i,s,l],[l,c,o,r]]}function _p(e,t){return{x:(e.x+t.x)/2,y:(e.y+t.y)/2}}function vp({x:e,y:t}){return{x:Math.floor(e+.5),y:Math.floor(t+.5)}}var yp=3,bp=class{constructor(){this.points=[],this.isSettingPoint=!1}onPointerDown(e,t,n,r){n.history?.hideLeftPixels(),this.color=r,this.isSettingPoint=!0,this.start??={x:e,y:t},this.drawPreview(n,this.getPoint(e,t,n))}onPointerMove(e,t,n){this.isSettingPoint&&this.drawPreview(n,this.getPoint(e,t,n))}onPointerUp(e,t,n){if(!this.isSettingPoint)return!1;this.isSettingPoint=!1;let r=this.getPoint(e,t,n);if(this.points.push(r),this.points.length<yp)return this.drawPreview(n,r),!1;let{start:i,points:a,color:o}=this;this.end(n,!0);let{context:s,lineWidth:c}=n;return!s||!i||!o?!1:(s.fillStyle=fu(o.stroke.value,c,n),xp(s,i,a,c),!0)}onFinish(e){return this.end(e),!1}onCancel(e){return this.end(e),!1}getPoint(e,t,{shiftKey:n}){let r={x:e,y:t};return n&&this.start&&this.points.length===0?bu(this.start,r):r}drawPreview(e,t){let{previewContext:n,element:r,lineWidth:i}=e,{start:a,color:o}=this;n&&a&&o&&(xu(a,t,r,!0),A(n),n.fillStyle=fu(o.stroke.value,i,e),xp(n,a,this.isSettingPoint?[...this.points,t]:this.points,i))}end(e,t=!1){t&&this.start?e.history?.wipeLeftPixels(dp([this.start,...this.points])):t?e.history?.wipeLeftPixels():e.history?.keepLeftPixels();let{previewContext:n,element:r}=e,i=this.start!==void 0;this.start=void 0,this.points=[],this.color=void 0,this.isSettingPoint=!1,A(n),i&&Cu(r)}};function xp(e,t,[n,...r],i){for(let a of pp(t,n,r,i))e.fillRect(a.x,a.y,a.width,a.height)}var Sp=class{constructor(){this.startPosition={x:0,y:0},this.hasHiddenSides=!1}onPointerDown(e,t,{element:n,history:r}){this.hasHiddenSides=r?.hideLeftPixels()??!1,this.startPosition={x:e,y:t},xu(this.startPosition,{x:e,y:t},n,!0)}onPointerMove(e,t,n,r){let{canvas:i,element:a,previewContext:o}=n,s=this.getEnd(e,t,n);i&&o&&this.draw(s,n,r,o),xu(this.startPosition,s,a,!0)}onPointerUp(e,t,n,r){let{canvas:i,context:a,element:o}=n,s=this.getEnd(e,t,n);return this.wipeHiddenSides(n,this.getBox(s)),i&&a&&this.draw(s,n,r,a),Cu(o),this.getStep(s,n)}onCancel({history:e}){return this.hasHiddenSides&&(this.hasHiddenSides=!1,e?.keepLeftPixels()),!1}wipeHiddenSides({history:e},t){this.hasHiddenSides&&(this.hasHiddenSides=!1,e?.wipeLeftPixels({x:t.left,y:t.top,width:t.width,height:t.height}))}getStep(e,{history:t}){let n=this.startPosition;return e.x===n.x||e.y===n.y?(t?.markChanged(),!1):!0}getEnd(e,t,{shiftKey:n}){let r={x:e,y:t};return n?function(e,t){let n=t.x-e.x,r=t.y-e.y,i=Math.min(Math.abs(n),Math.abs(r));return{x:e.x+Math.sign(n)*i,y:e.y+Math.sign(r)*i}}(this.startPosition,r):r}draw({x:e,y:t},n,r,i){A(n.previewContext),this.drawShape(this.getBox({x:e,y:t}),n,r,i)}getBox({x:e,y:t}){return{left:Math.min(this.startPosition.x,e),top:Math.min(this.startPosition.y,t),width:Math.abs(e-this.startPosition.x),height:Math.abs(t-this.startPosition.y)}}},Cp=class extends Sp{drawShape({left:e,top:t,width:n,height:r},i,a,o){let{fillStyle:s,lineWidth:c}=i;if(!s.stroke){o.fillStyle=a.fill.value,o.fillRect(e,t,n,r);return}if(c===1&&n===1&&r===1)return;let l=n-2*c,u=r-2*c;if(o.fillStyle=fu(a.stroke.value,c,i),l<=0||u<=0){o.fillRect(e,t,n,r);return}let d=e+c,f=t+c;o.fillRect(e,t,n,c),o.fillRect(e,f+u,n,c),o.fillRect(e,f,c,u),o.fillRect(d+l,f,c,u),s.fill&&(o.fillStyle=a.fill.value,o.fillRect(d,f,l,u))}},wp=class extends Sp{constructor(...e){super(...e),this.cornerSize=1/0}drawShape(e,t,n,r){let{width:i,height:a}=e,{fillStyle:o,lineWidth:s}=t;if(!o.stroke){let t=af(i,a,this.cornerSize);this.drawRows(r,e,t,n.fill.value);return}if(o.fill){let t=rf(i,a,s,this.cornerSize);this.drawRows(r,e,t,n.fill.value)}let c=nf(i,a,s,this.cornerSize);this.drawRows(r,e,c,fu(n.stroke.value,s,t))}drawRows(e,t,n,r){e.fillStyle=r,n.forEach((n,r)=>{for(let{left:i,right:a}of n)e.fillRect(t.left+i,t.top+r,a-i+1,1)})}},Tp=class extends wp{constructor(...e){super(...e),this.cornerSize=18}},Ep=class{constructor(){this.startPosition={x:0,y:0},this.hasHiddenSides=!1}onPointerDown(e,t,n,r){this.hasHiddenSides=n.history?.hideLeftPixels()??!1;let{previewContext:i,context:a,element:o,lineWidth:s}=n;i&&a&&(this.startPosition={x:e,y:t},i.fillStyle=a.fillStyle=fu(r.stroke.value,s,n),xu(this.startPosition,{x:e,y:t},o,!0))}onPointerMove(e,t,n){let{previewContext:r,canvas:i,element:a,lineWidth:o}=n;if(i&&r){let i=this.getEnd(e,t,n);this.drawLine(i.x,i.y,r,r,o),xu(this.startPosition,i,a,!0)}}onPointerUp(e,t,n){let{previewContext:r,context:i,canvas:a,element:o,lineWidth:s}=n,c=this.getEnd(e,t,n);return this.wipeHiddenSides(n,c),r&&i&&a&&this.drawLine(c.x,c.y,i,r,s),Cu(o),!0}onCancel({history:e}){return this.hasHiddenSides&&(this.hasHiddenSides=!1,e?.keepLeftPixels()),!1}wipeHiddenSides({history:e,lineWidth:t},n){this.hasHiddenSides&&(this.hasHiddenSides=!1,e?.wipeLeftPixels(dp([this.startPosition,n],t)))}getEnd(e,t,{shiftKey:n}){let r={x:e,y:t};return n?bu(this.startPosition,r):r}drawLine(e,t,n,r,i){A(r),function(e,t,n,r){xf(bf(e,t,n),r)}(this.startPosition,{x:e,y:t},i,n)}},em=new WeakMap,tm=new WeakMap;function nm(e,t){let n=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),`fillStyle`);if(!n?.get||!n.set)return;let r=n.set.bind(e),i=n.get.call(e);em.set(e,e=>{i=e,r(e)}),Object.defineProperty(e,"fillStyle",{configurable:!0,get:()=>i,set:n=>{i=n;let a=typeof n==`string`&&t()?function(e,t){let n=mu(t);if(!n)return;let r=ou(n),i=tm.get(e);return i||(i=new Map,tm.set(e,i)),i.has(r)||i.set(r,function(e,t){let n=document.createElement(`canvas`);n.width=n.height=8;let r=n.getContext(`2d`);if(!r)return null;let i=r.createImageData(8,8);for(let e=0;e<8;e++)for(let n=0;n<8;n++){let r=su(t,n,e)?0:255;i.data.set([r,r,r,255],4*(e*8+n))}return r.putImageData(i,0,0),e.createPattern(n,`repeat`)}(e,r)),i.get(r)??void 0}(e,n):void 0;r(a??n)}})}function rm(e,t){let n=em.get(e);n?n(t):e.fillStyle=t}var im=2;function am(e,t,n){let r=Math.min(...e.map(({x:e})=>e))-1,i=Math.min(...e.map(({y:e})=>e))-1,a=new Uint8Array(t*n);return ed(e,`evenodd`).forEach(e=>{let o=e.y-i,s=Math.max(e.x-r,0),c=Math.min(e.x-r+e.width,t);o>=0&&o<n&&c>s&&a.fill(1,o*t+s,o*t+c)}),a}function om(e,t,n){return`#${[e,t,n].map(e=>(255-e).toString(16).padStart(2,`0`)).join(``)}`}function sm(e,t,{canvas:n,context:r,previewContext:i}){if(!n||!r||!i)return;let a=fd([e,t],im).flatMap(e=>{let t=Math.max(e.x,0),r=Math.min(e.x+e.width,n.width);return e.y>=0&&e.y<n.height&&t<r?[{...e,x:t,width:r-t}]:[]});if(a.length===0)return;let o=Math.min(...a.map(({x:e})=>e)),s=Math.min(...a.map(({y:e})=>e)),c=Math.max(...a.map(({x:e,width:t})=>e+t)),l=Math.max(...a.map(({y:e})=>e+1)),{data:u}=r.getImageData(o,s,c-o,l-s);a.forEach(({x:e,y:t,width:n})=>{for(let r=e;r<e+n;r++){let e=4*((t-s)*(c-o)+r-o);rm(i,om(u[e],u[e+1],u[e+2])),i.fillRect(r,t,1,1)}})}function cm(e,{x:t,y:n,pixels:r},i){let a=e.createImageData(i.width,i.height);for(let e=0;e<i.height;e++){let o=4*((i.y-n+e)*r.width+i.x-t);a.data.set(r.data.subarray(o,o+4*i.width),4*e*i.width)}return a}function lm(e,{x:t,y:n,pixels:r}){let{context:i,history:a}=e;i&&a&&(i.putImageData(r,t,n),a.replaceLast())}function um({pixels:e}){return{width:e.width,height:e.height}}function dm({context:e,lastLift:t},n){let r=t.box;if(!e||!r)return;let{x:i,y:a,width:o,height:s}=r;n.staleHole={x:i,y:a,pixels:e.getImageData(i,a,o+1,s+1)}}function fm({context:e,history:t,selection:n}){let r=n?.staleHole;if(!e||!r)return!1;let{x:i,y:a,pixels:o}=r,s=e.getImageData(i,a,o.width,o.height);return e.putImageData(o,i,a),t?.commit(),e.putImageData(s,i,a),!0}function pm(e,t,n,r=!1){let i=Array.from({length:t},(e,t)=>t);if(t===e)return i;if(Math.abs(t-e)===1)return i.map(t=>Math.min(t,e-1));if(r)return function(e,t,n){let r=t.length,i;return i=n===`columns`?r<e?r-1-e%r:r%e:Math.floor((r<e?r:e-1)/2),t.map(t=>Math.floor((t*e+i)/r))}(e,i,n);let a=Math.floor(e/2);if(t>e){let r=n===`columns`?Math.max(a-1,0):a;return i.map(n=>Math.floor((n*e+r)/t))}return i.map(r=>{let i=(r+1)*e-Math.floor(t/2);return n===`rows`?Math.ceil(i/t)-1:Math.min(Math.floor(i/t),e-1)})}function mm(e,{width:t,height:n}){let r=hm(e.map(({x:e})=>e),t),i=hm(e.map(({y:e})=>e),n);return r.map((e,t)=>({x:e,y:i[t]}))}function hm(e,t){let n=Math.max(...e)-Math.min(...e)+3,r=10*t/n,i=r>=10?Math.floor(r):Math.ceil(r);return e.map(e=>Math.floor((e*i+5)/10))}function gm(e,t,n,r,i=!1){let a=e.createImageData(n,r);return _m(vm(t),t.width,vm(a),n,i),a}function _m(e,t,n,r,i=!1){let a=n.length/r,o=pm(t,r,`columns`,i),s=pm(e.length/t,a,`rows`,i);for(let i=0;i<a;i++){let a=s[i]*t;for(let t=0;t<r;t++)n[i*r+t]=e[a+o[t]]}}function vm({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}function ym(e,t){let{context:n,selection:r,colors:i}=e;if(n&&r&&!r.pixels&&(r.pixels=ah(e,r),wm(e),!t)){sh(n,r,i.secondary);let{x:t,y:a,width:o,height:s}=r;r.hole={x:t,y:a,width:o,height:s},e.lastLift.box=r.hole}}function bm(e,{x:t,y:n,width:r,height:i},a){let{blackAndWhite:o,colors:s,context:c,selection:l}=e,{area:u=!0}=a??{};c&&l&&(ym(e,!1),l.pixels&&(l.path&&(l.path=mm(l.path,{width:r,height:i}),l.mask=am(l.path,r,i)),l.leftOutLight=(l.path?u:!o)?{secondary:s.secondary,light:!o}:void 0,l.pixels=gm(c,l.pixels,r,i,o),Object.assign(l,{x:t,y:n,width:r,height:i,hidden:void 0})))}function xm(e,t){e.drawOpaque!==t&&(e.drawOpaque=t,e.selection&&(e.selection.leftOutLight=void 0),Cm(e))}function Sm(e,t){e.colors.secondary=t,e.selection&&(e.selection.leftOutLight=void 0),Cm(e)}function Cm(e){let{drawOpaque:t,selection:n}=e,r=n?.copy;if(t||!n||n.pixels||!r)return;let{width:i,height:a}=r.pixels,o=i===n.width&&a===n.height;(!n.mask||o)&&(n.showsCopy=!0)}function wm(e,t=!1){let{previewContext:n,selection:r}=e;r&&(r.showsCopy&&(r.showsCopy=void 0,A(n)),t&&(r.copy=void 0))}function Tm(e){ch(e)}function Em(e){e.selection?.emptied||Tm(e)}function eh(e){let{drawOpaque:t,previewContext:n}=e,r=th(e.selection);if(!n||!r)return;A(n);let{x:i,y:a,pixels:o,mask:s}=r;if(r.hidden||r.hiddenWhileHeld)return;if(t&&!s){n.putImageData(o,i,a);return}let{width:c,height:l}=o,u=n.createImageData(c,l),d=lh(r,e,!0);for(let e=0;e<c*l;e++)if(!d(e)){let t=4*e;u.data.set(o.data.subarray(t,t+4),t)}n.putImageData(u,i,a)}function th(e){return e?.pixels?e:e?.showsCopy&&e.copy?{...e,...e.copy}:void 0}function nh(e){let{selection:t}=e,n=!!t?.pixels;return n&&(t.copiedWithCtrl&&function(e,t){let{context:n,history:r}=e,{before:i}=t,a=i&&function(e,t){let n=Math.max(e.x,t.x),r=Math.max(e.y,t.y),i=Math.min(e.x+e.width,t.x+t.width),a=Math.min(e.y+e.height,t.y+t.height);if(!(i<=n||a<=r))return{x:n,y:r,width:i-n,height:a-r}}({...i,...um(i)},t);if(!i||!a||!n||!r)return;let o=n.getImageData(a.x,a.y,a.width,a.height);n.putImageData(cm(n,i,a),a.x,a.y),r.replaceLast(),n.putImageData(o,a.x,a.y)}(e,t),Em(e),A(e.previewContext)),rh(e),n}function rh(e){let{selection:t}=e;if(wm(e),t&&!t.pixels){let{x:n,y:r,width:i,height:a}=t;e.history?.leaveOutPixels({x:n,y:r,width:i+1,height:a+1})}e.selection=null}function ih(e){let{context:t,selection:n}=e;return!t||!n?.showsCopy?n:{...n,pixels:ah(e,n)}}function ah(e,t){let{colors:n,context:r}=e,i=oh(r,t,n.secondary),a=th(t);if(!a||t.pixels)return i;let o=lh(a,e),{width:s,height:c}=a.pixels;for(let e=0;e<c;e++){let n=(a.y-t.y+e)*t.width;for(let r=0;r<s;r++){let c=e*s+r;if(!o(c)){let e=4*(n+a.x-t.x+r);i.data.set(a.pixels.data.subarray(4*c,4*c+4),e)}}}return i}function oh(e,{x:t,y:n,width:r,height:i,mask:a},o){let s=e.getImageData(t,n,r,i);if(a){let{r:e,g:t,b:n}=nu(o);a.forEach((r,i)=>{r||s.data.set([e,t,n,255],4*i)})}return s}function sh(e,{x:t,y:n,width:r,height:i,mask:a},o){if(e.fillStyle=o,!a)e.fillRect(t,n,r,i);else for(let o=0;o<i;o++){let i=0;for(;i<r;){let s=i;for(;i<r&&a[o*r+i];)i++;i>s&&e.fillRect(t+s,n+o,i-s,1),i++}}}function ch({blackAndWhite:e,colors:t,context:n,drawOpaque:r,selection:i}){if(!n||!i?.pixels)return;let{x:a,y:o,pixels:s,mask:c}=i;if(r&&!c){n.putImageData(s,a,o);return}let l=Math.max(0,a),u=Math.max(0,o),d=Math.min(n.canvas.width,a+s.width)-l,f=Math.min(n.canvas.height,o+s.height)-u;if(d<=0||f<=0)return;let p=lh(i,{blackAndWhite:e,colors:t,drawOpaque:r}),m=n.getImageData(l,u,d,f);for(let e=0;e<f;e++)for(let t=0;t<d;t++){let n=(u+e-o)*s.width+l+t-a,r=4*n;p(n)||m.data.set(s.data.subarray(r,r+4),4*(e*d+t))}n.putImageData(m,l,u)}function lh(e,{blackAndWhite:t,colors:{secondary:n},drawOpaque:r},i=!1){let{pixels:a,mask:o}=e,s=e=>!!o&&!o[e];if(!a)return s;let c=function(e,t){let n=e.leftOutLight;if(!n)return;let r=nu(t),i=nu(n.secondary),a=r.r===i.r&&r.g===i.g&&r.b===i.b;return a||(e.leftOutLight=void 0),a?n:void 0}(e,n);if(c?.light&&(i||!c.pressed)){let e=uh(a);return t=>s(t)||e(4*t)}let l=()=>!1,u=r?l:function(e,t,n){return n?ou(nu(t))===0?()=>!0:dh(e,`#ffffff`):dh(e,t)}(a,n,t),d=c?.light===!1?dh(a,`#ffffff`):l;return e=>s(e)||u(4*e)||d(4*e)}function uh({data:e}){return t=>uu({r:e[t],g:e[t+1],b:e[t+2]})}function dh({data:e},t){let{r:n,g:r,b:i}=nu(t);return t=>e[t]===n&&e[t+1]===r&&e[t+2]===i}var fh={cross:{white:`M15 6h1v8h-1zM17 6h1v8h-1zM6 15h8v1h-8zM19 15h8v1h-8zM6 17h8v1h-8zM19 17h8v1h-8zM15 19h1v8h-1zM17 19h1v8h-1z`,black:`M16 6h1v9h-1zM15 14h1v1h-1zM17 14h1v1h-1zM14 15h1v3h-1zM18 15h1v3h-1zM6 16h8v1h-8zM16 16h1v1h-1zM19 16h8v1h-8zM15 18h3v1h-3zM16 19h1v8h-1z`,hotSpot:{x:16,y:16},fallback:`crosshair`},dottedCross:{white:`M14 7h1v1h-1zM14 9h1v1h-1zM14 11h1v1h-1zM14 13h1v1h-1zM6 15h1v1h-1zM8 15h1v1h-1zM10 15h1v1h-1zM12 15h1v1h-1zM16 15h1v1h-1zM18 15h1v1h-1zM20 15h1v1h-1zM22 15h1v1h-1zM14 17h1v1h-1zM14 19h1v1h-1zM14 21h1v1h-1zM14 23h1v1h-1z`,black:`M14 6h1v1h-1zM14 8h1v1h-1zM14 10h1v1h-1zM14 12h1v1h-1zM5 15h1v1h-1zM7 15h1v1h-1zM9 15h1v1h-1zM11 15h1v1h-1zM17 15h1v1h-1zM19 15h1v1h-1zM21 15h1v1h-1zM23 15h1v1h-1zM14 18h1v1h-1zM14 20h1v1h-1zM14 22h1v1h-1zM14 24h1v1h-1z`,hotSpot:{x:14,y:15},fallback:`crosshair`},pipette:{white:`M19 8h3v1h-3zM18 9h1v1h-1zM22 9h1v1h-1zM17 10h1v1h-1zM19 10h1v1h-1zM23 10h1v3h-1zM15 11h2v1h-2zM14 12h1v1h-1zM15 13h1v1h-1zM22 13h1v1h-1zM14 14h1v1h-1zM16 14h1v3h-1zM21 14h1v1h-1zM13 15h1v1h-1zM15 15h1v3h-1zM17 15h1v1h-1zM20 15h1v2h-1zM12 16h1v1h-1zM14 16h1v3h-1zM18 16h1v1h-1zM11 17h1v1h-1zM13 17h1v3h-1zM17 17h1v1h-1zM19 17h1v1h-1zM10 18h1v1h-1zM12 18h1v3h-1zM16 18h1v1h-1zM9 19h1v1h-1zM11 19h1v3h-1zM15 19h1v1h-1zM8 20h1v3h-1zM10 20h1v2h-1zM14 20h1v1h-1zM13 21h1v1h-1zM12 22h1v1h-1zM9 23h3v1h-3z`,black:`M19 9h3v1h-3zM18 10h1v6h-1zM20 10h3v3h-3zM17 11h1v4h-1zM19 11h1v6h-1zM15 12h2v1h-2zM16 13h1v1h-1zM20 13h2v1h-2zM15 14h1v1h-1zM20 14h1v1h-1zM14 15h1v1h-1zM13 16h1v1h-1zM17 16h1v1h-1zM12 17h1v1h-1zM16 17h1v1h-1zM11 18h1v1h-1zM15 18h1v1h-1zM10 19h1v1h-1zM14 19h1v1h-1zM9 20h1v3h-1zM13 20h1v1h-1zM12 21h1v1h-1zM10 22h2v1h-2z`,hotSpot:{x:8,y:23},fallback:`crosshair`},pencil:{white:`M18 8h3v1h-3zM17 9h1v1h-1zM21 9h1v1h-1zM16 10h1v2h-1zM18 10h3v2h-3zM22 10h1v2h-1zM15 12h1v2h-1zM18 12h2v1h-2zM21 12h1v2h-1zM17 13h1v4h-1zM14 14h1v2h-1zM16 14h1v5h-1zM18 14h1v1h-1zM20 14h1v2h-1zM13 16h1v2h-1zM15 16h1v4h-1zM19 16h1v2h-1zM12 18h1v6h-1zM14 18h1v1h-1zM18 18h1v2h-1zM17 20h1v1h-1zM16 21h1v1h-1zM15 22h1v1h-1zM14 23h1v1h-1zM13 24h1v1h-1z`,black:`M18 9h3v1h-3zM17 10h1v3h-1zM21 10h1v2h-1zM16 12h1v2h-1zM20 12h1v2h-1zM18 13h2v1h-2zM15 14h1v2h-1zM19 14h1v2h-1zM18 15h1v3h-1zM14 16h1v2h-1zM17 17h1v3h-1zM13 18h1v6h-1zM14 19h1v4h-1zM16 19h1v2h-1zM15 20h1v2h-1z`,hotSpot:{x:12,y:24},fallback:`crosshair`},magnifier:{white:`M13 7h4v1h-4zM11 8h2v1h-2zM17 8h2v1h-2zM10 9h1v1h-1zM13 9h4v10h-4zM19 9h1v1h-1zM9 10h1v2h-1zM11 10h2v8h-2zM17 10h2v8h-2zM20 10h1v2h-1zM8 12h1v4h-1zM10 12h1v4h-1zM19 12h1v4h-1zM21 12h1v4h-1zM9 16h1v2h-1zM20 16h1v2h-1zM10 18h1v1h-1zM17 18h1v1h-1zM21 18h1v1h-1zM11 19h2v1h-2zM18 19h1v1h-1zM22 19h1v1h-1zM13 20h5v1h-5zM19 20h1v1h-1zM23 20h1v1h-1zM18 21h1v1h-1zM20 21h1v1h-1zM24 21h1v2h-1zM19 22h1v1h-1zM21 22h1v1h-1zM20 23h1v1h-1zM23 23h1v1h-1zM21 24h2v1h-2z`,black:`M13 8h4v1h-4zM11 9h2v1h-2zM17 9h2v1h-2zM10 10h1v2h-1zM19 10h1v2h-1zM9 12h1v4h-1zM20 12h1v4h-1zM10 16h1v2h-1zM19 16h1v4h-1zM11 18h2v1h-2zM18 18h1v1h-1zM20 18h1v3h-1zM13 19h5v1h-5zM21 19h1v3h-1zM18 20h1v1h-1zM22 20h1v4h-1zM19 21h1v1h-1zM23 21h1v2h-1zM20 22h1v1h-1zM21 23h1v1h-1z`,hotSpot:{x:10,y:9},fallback:`zoom-in`},move:{white:`M8 0h2v1h-2zM7 1h1v1h-1zM10 1h1v1h-1zM6 2h1v1h-1zM11 2h1v1h-1zM5 3h1v2h-1zM12 3h1v2h-1zM6 4h2v1h-2zM10 4h2v1h-2zM3 5h2v1h-2zM7 5h1v3h-1zM10 5h1v3h-1zM13 5h2v1h-2zM2 6h1v1h-1zM4 6h1v2h-1zM13 6h1v2h-1zM15 6h1v1h-1zM1 7h1v1h-1zM5 7h2v1h-2zM11 7h2v1h-2zM16 7h1v1h-1zM0 8h1v2h-1zM17 8h1v2h-1zM1 10h1v1h-1zM4 10h4v1h-4zM10 10h4v1h-4zM16 10h1v1h-1zM2 11h1v1h-1zM4 11h1v2h-1zM7 11h1v3h-1zM10 11h1v3h-1zM13 11h1v2h-1zM15 11h1v1h-1zM3 12h1v1h-1zM14 12h1v1h-1zM5 13h2v1h-2zM11 13h2v1h-2zM5 14h1v1h-1zM12 14h1v1h-1zM6 15h1v1h-1zM11 15h1v1h-1zM7 16h1v1h-1zM10 16h1v1h-1zM8 17h2v1h-2z`,black:`M8 1h2v16h-2zM7 2h1v2h-1zM10 2h1v2h-1zM6 3h1v1h-1zM11 3h1v1h-1zM3 6h1v6h-1zM14 6h1v6h-1zM2 7h1v4h-1zM15 7h1v4h-1zM1 8h1v2h-1zM4 8h4v2h-4zM10 8h4v2h-4zM16 8h1v2h-1zM6 14h2v1h-2zM10 14h2v1h-2zM7 15h1v1h-1zM10 15h1v1h-1z`,hotSpot:{x:9,y:9},fallback:`move`},leftRight:{white:`M11 11h2v1h-2zM20 11h2v1h-2zM10 12h1v1h-1zM12 12h1v3h-1zM20 12h1v3h-1zM22 12h1v1h-1zM9 13h1v1h-1zM23 13h1v1h-1zM8 14h1v1h-1zM13 14h7v1h-7zM24 14h1v1h-1zM7 15h1v1h-1zM25 15h1v1h-1zM8 16h1v1h-1zM12 16h9v1h-9zM24 16h1v1h-1zM9 17h1v1h-1zM12 17h1v3h-1zM20 17h1v3h-1zM23 17h1v1h-1zM10 18h1v1h-1zM22 18h1v1h-1zM11 19h1v1h-1zM21 19h1v1h-1z`,black:`M11 12h1v7h-1zM21 12h1v7h-1zM10 13h1v5h-1zM22 13h1v5h-1zM9 14h1v3h-1zM23 14h1v3h-1zM8 15h1v1h-1zM12 15h9v1h-9zM24 15h1v1h-1z`,hotSpot:{x:16,y:15},fallback:`ew-resize`},upDown:{white:`M15 7h1v1h-1zM14 8h1v1h-1zM16 8h1v1h-1zM13 9h1v1h-1zM17 9h1v1h-1zM12 10h1v1h-1zM18 10h1v1h-1zM11 11h1v2h-1zM19 11h1v2h-1zM12 12h3v1h-3zM16 12h3v1h-3zM14 13h1v6h-1zM16 13h1v6h-1zM11 18h3v1h-3zM17 18h3v1h-3zM11 19h1v1h-1zM19 19h1v1h-1zM12 20h1v1h-1zM18 20h1v1h-1zM13 21h1v1h-1zM17 21h1v1h-1zM14 22h1v1h-1zM16 22h1v1h-1zM15 23h1v1h-1z`,black:`M15 8h1v15h-1zM14 9h1v3h-1zM16 9h1v3h-1zM13 10h1v2h-1zM17 10h1v2h-1zM12 11h1v1h-1zM18 11h1v1h-1zM12 19h3v1h-3zM16 19h3v1h-3zM13 20h2v1h-2zM16 20h2v1h-2zM14 21h1v1h-1zM16 21h1v1h-1z`,hotSpot:{x:15,y:15},fallback:`ns-resize`},fallingDiagonal:{white:`M9 9h7v1h-7zM9 10h1v6h-1zM15 10h1v1h-1zM14 11h1v1h-1zM13 12h1v1h-1zM12 13h1v1h-1zM14 13h1v1h-1zM11 14h1v1h-1zM13 14h1v1h-1zM15 14h1v1h-1zM10 15h1v1h-1zM14 15h1v1h-1zM16 15h1v1h-1zM20 15h2v1h-2zM15 16h1v1h-1zM17 16h1v1h-1zM19 16h1v1h-1zM21 16h1v6h-1zM16 17h1v1h-1zM18 17h1v1h-1zM17 18h1v1h-1zM16 19h1v1h-1zM15 20h1v2h-1zM16 21h5v1h-5z`,black:`M10 10h5v1h-5zM10 11h4v1h-4zM10 12h3v1h-3zM10 13h2v1h-2zM13 13h1v1h-1zM10 14h1v1h-1zM14 14h1v1h-1zM15 15h1v1h-1zM16 16h1v1h-1zM20 16h1v5h-1zM17 17h1v1h-1zM19 17h1v4h-1zM18 18h1v3h-1zM17 19h1v2h-1zM16 20h1v1h-1z`,hotSpot:{x:15,y:15},fallback:`nwse-resize`},risingDiagonal:{white:`M16 9h7v1h-7zM16 10h1v1h-1zM22 10h1v5h-1zM17 11h1v1h-1zM18 12h1v1h-1zM17 13h1v1h-1zM19 13h1v1h-1zM16 14h1v1h-1zM18 14h1v1h-1zM20 14h1v1h-1zM10 15h2v1h-2zM15 15h1v1h-1zM17 15h1v1h-1zM21 15h2v1h-2zM10 16h1v5h-1zM12 16h1v1h-1zM14 16h1v1h-1zM16 16h1v1h-1zM13 17h1v1h-1zM15 17h1v1h-1zM14 18h1v1h-1zM15 19h1v1h-1zM16 20h1v1h-1zM10 21h7v1h-7z`,black:`M17 10h5v1h-5zM18 11h4v1h-4zM19 12h3v1h-3zM18 13h1v1h-1zM20 13h2v1h-2zM17 14h1v1h-1zM21 14h1v1h-1zM16 15h1v1h-1zM11 16h1v1h-1zM15 16h1v1h-1zM11 17h2v1h-2zM14 17h1v1h-1zM11 18h3v1h-3zM11 19h4v1h-4zM11 20h5v1h-5z`,hotSpot:{x:16,y:15},fallback:`nesw-resize`},fill:{white:`M14 8h2v1h-2zM13 9h1v1h-1zM16 9h1v1h-1zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h2v1h-2zM11 11h1v1h-1zM13 11h3v1h-3zM18 11h1v1h-1zM10 12h1v1h-1zM12 12h3v1h-3zM16 12h2v1h-2zM19 12h1v1h-1zM9 13h1v1h-1zM11 13h6v1h-6zM20 13h1v1h-1zM8 14h1v2h-1zM10 14h6v1h-6zM21 14h1v1h-1zM11 15h1v1h-1zM13 15h2v1h-2zM20 15h1v1h-1zM22 15h1v2h-1zM9 16h2v1h-2zM12 16h2v1h-2zM19 16h2v1h-2zM10 17h1v1h-1zM12 17h1v1h-1zM18 17h2v1h-2zM21 17h1v1h-1zM11 18h1v1h-1zM17 18h2v1h-2zM20 18h1v1h-1zM12 19h1v1h-1zM16 19h2v1h-2zM19 19h1v1h-1zM13 20h1v1h-1zM15 20h2v1h-2zM18 20h1v1h-1zM14 21h1v1h-1zM17 21h1v1h-1zM15 22h2v1h-2z`,black:`M14 9h2v1h-2zM13 10h1v1h-1zM15 10h1v1h-1zM8 11h3v1h-3zM12 11h1v1h-1zM16 11h2v1h-2zM7 12h3v1h-3zM11 12h1v1h-1zM15 12h1v1h-1zM18 12h1v1h-1zM6 13h3v1h-3zM10 13h1v1h-1zM17 13h3v1h-3zM6 14h2v2h-2zM9 14h1v1h-1zM16 14h5v1h-5zM9 15h2v1h-2zM12 15h1v1h-1zM15 15h5v1h-5zM21 15h1v2h-1zM6 16h3v4h-3zM11 16h1v2h-1zM14 16h5v1h-5zM13 17h5v1h-5zM20 17h1v1h-1zM12 18h5v1h-5zM19 18h1v1h-1zM13 19h3v1h-3zM18 19h1v1h-1zM7 20h2v2h-2zM14 20h1v1h-1zM17 20h1v1h-1zM15 21h2v1h-2zM8 22h1v1h-1z`,hotSpot:{x:8,y:22},fallback:`crosshair`},airbrush:{white:`M12 10h1v1h-1zM14 10h4v1h-4zM18 11h1v1h-1zM12 12h1v4h-1zM15 12h2v1h-2zM19 12h1v1h-1zM14 13h2v1h-2zM17 13h2v1h-2zM20 13h1v1h-1zM14 14h1v1h-1zM17 14h3v1h-3zM21 14h1v1h-1zM16 15h1v1h-1zM18 15h3v1h-3zM22 15h1v1h-1zM13 16h1v1h-1zM17 16h1v1h-1zM19 16h3v1h-3zM23 16h1v2h-1zM14 17h1v1h-1zM18 17h1v1h-1zM20 17h2v1h-2zM15 18h1v1h-1zM19 18h1v1h-1zM22 18h1v1h-1zM16 19h1v1h-1zM21 19h1v1h-1zM17 20h1v1h-1zM20 20h1v1h-1zM18 21h2v1h-2z`,black:`M9 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM8 11h1v1h-1zM10 11h1v1h-1zM12 11h6v1h-6zM7 12h1v1h-1zM9 12h1v1h-1zM11 12h1v1h-1zM13 12h2v1h-2zM17 12h2v1h-2zM8 13h1v1h-1zM10 13h1v1h-1zM13 13h1v2h-1zM16 13h1v1h-1zM19 13h1v1h-1zM7 14h1v1h-1zM9 14h1v1h-1zM15 14h2v1h-2zM20 14h1v1h-1zM8 15h1v1h-1zM10 15h1v1h-1zM13 15h3v1h-3zM17 15h1v1h-1zM21 15h1v1h-1zM7 16h1v1h-1zM9 16h1v1h-1zM14 16h3v1h-3zM18 16h1v1h-1zM22 16h1v2h-1zM8 17h1v1h-1zM15 17h3v1h-3zM19 17h1v1h-1zM7 18h1v1h-1zM9 18h1v1h-1zM16 18h3v1h-3zM20 18h2v1h-2zM8 19h1v1h-1zM17 19h4v1h-4zM7 20h1v1h-1zM18 20h2v1h-2zM8 21h1v1h-1zM7 22h1v1h-1z`,hotSpot:{x:7,y:22},fallback:`crosshair`}};function ph({white:e,black:t}){return`<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32' shape-rendering='crispEdges'><path fill='#fff' d='${e}'/><path d='${t}'/></svg>`}var mh={"%":`%25`,"#":`%23`,'"':`%22`,"<":`%3C`,">":`%3E`},j=Object.fromEntries(Object.entries(fh).map(([e,t])=>[e,function(e){let t=ph(e).replaceAll(/[%#"<>]/g,e=>mh[e]),{hotSpot:n,fallback:r}=e;return`url("data:image/svg+xml,${t}") ${n.x} ${n.y}, ${r}`}(t)])),hh={move:j.move,"ew-resize":j.leftRight,"ns-resize":j.upDown,"nwse-resize":j.fallingDiagonal,"nesw-resize":j.risingDiagonal};function gh(e){let t=Ta(e);return hh[t]??t}function _h({x:e,y:t,width:n,height:r},i){let a=e*i,o=t*i,s=(e+n)*i-1,c=(t+r)*i-1,l=(e,t,n)=>({x:n,y:e,width:1,height:t-e+1}),u=e=>({x:a,y:e,width:s-a+1,height:1});return[u(o),u(c),l(o,c-1,a),l(o+1,c,s)].filter(e=>e.width>0&&e.height>0)}function vh({selection:e}){return e?.leftOutline?(e.leftOutline=void 0,!0):!1}var yh={horizontal:`middle`,vertical:`middle`};function bh(e,t){return!!e&&Math.floor(e.x)===Math.floor(t.x)&&Math.floor(e.y)===Math.floor(t.y)}var xh=class{constructor(){this.startPosition={x:0,y:0},this.scaledInDrag=!1,this.ctrlAtPress=!1,this.shiftAtPress=!1,this.shiftAtBoxPressBefore=!1,this.keptFloating=!1,this.putDownAtPress=!1,this.shownAtPress=!1,this.hidAtPress=!1,this.emptiedAtPress=!1,this.putDownAndKept=!1,this.scaledWhileHandleHeld=!1,this.opensMenu=!1,this.ignoresDrag=!1}onPointerDown(e,t,n,r,i){let a=this.onScreen(e,t,n,i);this.pressPosition=a,this.letGoBox=void 0,this.heldAt=a,this.scaledAt=void 0,this.grip=void 0,this.handle=void 0,this.scaledWhileHandleHeld=!1,this.dirtyBeforeMove=void 0,this.opensMenu=r?.stroke.key===`secondary`,this.ignoresDrag=!1;let{selection:o}=n,s=this.hit(n,a);if(!this.keepsLeftOutline(s)&&vh(n)&&k(n.element),o&&s&&this.opensMenu)this.ignoresDrag=!0,Ca(s)&&this.requestMenu({x:e,y:t},!0,n);else if(o&&s){if(Ca(s))this.grip={x:e-o.x,y:t-o.y},this.scaledInDrag=!1,this.keptFloating=!1,this.ctrlAtPress=n.ctrlKey,this.shiftAtPress=n.shiftKey&&!n.ctrlKey,this.shiftAtBoxPressBefore=n.boxPress.shift,n.boxPress.shift=this.shiftAtPress,function(e,t){let n=e.leftOutLight;n?.light&&!t&&(n.pressed=!0)}(o,n.drawOpaque),this.pressBox(n,o),this.hideAtPress(n,o);else{this.handle=s,this.putDownAndKept=!1,o.staleHole=void 0;let{x:e,y:t,width:r,height:i}=o;this.handleBox={x:e,y:t,width:r,height:i},this.handleScroll=Es(n)}}else this.beginArea(e,t),this.letGoAtPress(n),k(n.element)}keepsLeftOutline(e){return!!e&&(this.opensMenu||!Ca(e))}letGoAtPress(e){let t=this.putDownAndKept;this.putDownAndKept=!1;let n=Sh(e);nh(e)&&(t?e.history?.commitIfChanged():e.history?.commit(n))}onPointerMove(e,t,n,r,i){let{selection:a}=n,o=this.onScreen(e,t,n,i);if(!this.ignoresDrag){if((this.grip||this.handle)&&(this.heldAt=o),this.grip)bh(this.scaledAt,o)||!a?.moving&&this.isAtPress(o)||this.moveSelection(e,t,n);else if(this.handle){let r=bh(this.scaledAt??this.pressPosition,o);(a?.outline||!r)&&this.showStretch(e,t,n)}else this.dragArea(e,t,n)}}onPointerUp(e,t,n,r,i){let a=this.onScreen(e,t,n,i);if(this.ignoresDrag)return this.ignoresDrag=!1,!1;if(this.grip)return this.endMove(e,t,n,a),!1;if(this.handle)return this.endStretch(e,t,n,a),!1;let{element:o,previewContext:s}=n;A(s),Cu(o);let c=this.endArea(e,t,n);c&&(n.selection=c,k(o));let l=this.opensMenu&&this.getMenuPointAfterArea(n,e,t);l&&this.requestMenu(l,!1,n)}isDrawing(e){return!!e?.selection?.pixels}getStepBox(){return this.letGoBox}onFinish(e){this.grip=void 0,this.handle=void 0;let t=!!e.selection;this.letGoBox=Sh(e);let n=nh(e);return t&&k(e.element),n}onCancel(e){var t;this.grip=void 0,this.handle=void 0;let n=!!e.selection,r=((t=!!e.selection?.pixels)&&(A(e.previewContext),e.history?.revert()),rh(e),t);return n&&k(e.element),r}onUndo(e){return e.selection?.pixels?(this.onFinish(e),e.history?.commit(this.getStepBox()),!1):this.onCancel(e)}onDragCancel(e,t){let{element:n,selection:r}=e;return this.ignoresDrag?(this.ignoresDrag=!1,!0):(this.grip&&r&&this.showAfterHold(e,r),this.grip&&(e.boxPress.shift=this.shiftAtBoxPressBefore),this.grip&&this.emptiedAtPress&&!r?.moving?(this.cancelEmptiedPress(e),!0):!this.handle||!r?this.grip&&r&&this.takesBackLastStep(e,r)?(this.cancelCopy(e),!0):(this.restoreDirty(e),!1):(this.handle=void 0,r.outline=void 0,r.leftOutline=void 0,t===`escape`?(r.leftOutline=r.lostOutline,this.lift(e,!1)):this.scaledWhileHandleHeld?(e.history?.revert(),r.hidden=!0,r.revertedPaste=r.pasted,r.pasted=void 0):this.lift(e,!0),r.lostOutline=void 0,Cu(n),k(n),!0))}restoreDirty({document:e}){this.dirtyBeforeMove!==void 0&&(e.dirty=this.dirtyBeforeMove,this.dirtyBeforeMove=void 0)}cancelCopy(e){let{element:t,history:n,previewContext:r,selection:i}=e;this.grip=void 0,this.dirtyBeforeMove=void 0,A(r),e.selection=null,this.keptFloating?n?.revert():n?.canRedo()?n.redo():(n?.dropLast(),this.ctrlAtPress&&i?.moving&&i.before&&lm(e,i.before)),k(t)}cancelEmptiedPress(e){let{element:t,history:n,previewContext:r}=e;this.grip=void 0,this.restoreDirty(e),A(r),e.selection=null,n?.commit(),k(t)}takesBackLastStep({history:e},t){return this.ctrlAtPress&&t.moving?!0:(this.ctrlAtPress||!this.shiftAtPress&&!t.pixels)&&!e?.canRedo()}keepsDragOnEscape(e){return e}hidesPosition(e,t,n,r){if(this.handle)return!0;if(this.grip)return!n.selection?.moving;let i=this.onScreen(e,t,n,r);return!!this.hit(n,i)}getCursor(e,t,n,r){let i=this.grip?yh:this.handle,a=this.onScreen(e,t,n,r),o=i??this.hit(n,a);return o&&gh(o)}getMenuPointAfterArea(e,t,n){return{x:t,y:n}}requestMenu(e,t,{element:n}){this.opensMenu=!1,n?.dispatchEvent(new CustomEvent(`selection-menu`,{detail:{point:e,onPress:t}}))}beginArea(e,t){this.startPosition={x:e,y:t}}dragArea(e,t,n){let{element:r,previewContext:i}=n,a=this.getEndPosition(e,t,n);(function(e,t,n){A(n),n?.setLineDash([4]),n?.strokeRect(e.x+.5,e.y+.5,t.x-e.x,t.y-e.y),n?.setLineDash([])})(this.startPosition,a,i),xu(this.startPosition,a,r)}endArea(e,t,n){let r=this.startPosition,i=this.getEndPosition(e,t,n);if(i.x!==r.x&&i.y!==r.y)return{x:Math.min(r.x,i.x),y:Math.min(r.y,i.y),width:Math.abs(i.x-r.x)+1,height:Math.abs(i.y-r.y)+1}}moveSelection(e,t,n){let{element:r,selection:i}=n;if(!i||!this.grip)return;i.hiddenWhileHeld=void 0,i.moving||(this.beginMove(n,i),function(e){e.leftOutLight?.pressed&&(e.leftOutLight=void 0)}(i),k(r));let a=this.getScaleShift(i);i.x=e-this.grip.x-a.x,i.y=t-this.grip.y-a.y,this.scaledAt=void 0,this.leavesTrail()&&Tm(n),r?.dispatchEvent(new CustomEvent(`selection-move`,{bubbles:!0,composed:!0}))}beginMove(e,t){t.moving=!0;let{emptied:n}=t;t.emptied=void 0,t.hidden=void 0,t.liftedWithoutStep=void 0,t.liftedWithStep=void 0,t.pixels?(n&&e.history?.commit(),n&&this.shiftAtPress&&dm(e,t)):(this.dirtyBeforeMove=e.document?.dirty,t.copiedWithCtrl=this.ctrlAtPress||void 0,this.leavesCopy()?ym(e,!0):this.lift(e,!1))}pressBox(e,t){if(this.putDownAtPress=!1,this.putDownAndKept=!1,this.shownAtPress=!1,this.emptiedAtPress=!!t.emptied,t.pixels&&(t.before=void 0),!t.pixels||!this.leavesCopy())return;let{liftedWithoutStep:n,liftedWithStep:r}=t;t.liftedWithoutStep=void 0,t.liftedWithStep=void 0,this.shiftAtBoxPressBefore?(this.keptFloating=!0,this.keepFloating(e,n,r)):(this.ctrlAtPress||!t.pasted)&&(n&&e.history?.repeatLast(),this.shownAtPress=!!t.hidden&&!t.emptied,this.shownAtPress&&(t.hidden=void 0),Em(e),e.history?.commit(),this.putDownAtPress=!0)}keepFloating(e,t,n){let{history:r}=e;this.leavesCopy()&&(t||n)&&(t&&r?.repeatLast(),this.ctrlAtPress||r?.replaceLast())}lift(e,t){e.selection?.pixels||e.history?.commit(Sh(e)),ym(e,t)}leavesCopy(){return this.ctrlAtPress||this.shiftAtPress}leavesTrail(){return this.shiftAtPress}endMove(e,t,n,r){let{element:i,selection:a}=n,o=this.grip;if(!a||!o){this.grip=void 0;return}this.showAfterHold(n,a);let s=a.moving||e-o.x!==a.x||t-o.y!==a.y||!this.isAtPress(r);this.putDownAndKept=!s&&this.shiftAtPress&&this.putDownAtPress&&!this.shownAtPress,s?(bh(this.scaledAt,r)||this.moveSelection(e,t,n),a.moving=!1,k(i)):this.emptiedAtPress?this.releaseEmptied(n,a):this.hidAtPress?this.emptyBox(n,a):this.recordsShiftClick(a)&&(n.history?.canRedo()||n.history?.commit()),!s&&!a.pixels&&wm(n,!0),this.grip=void 0}releaseEmptied(e,t){this.hidAtPress?this.emptyBox(e,t):t.emptied=void 0,e.history?.commit()}recordsShiftClick(e){return this.shiftAtPress?!e.pixels||this.putDownAtPress&&!this.shownAtPress:!1}hideAtPress(e,t){this.hidAtPress=this.shiftAtPress&&!!t.pixels&&!this.putDownAtPress,this.hidAtPress&&(t.hidden=!0,k(e.element))}emptyBox(e,t){t.hidden=!0,t.emptied??=t.pasted?`paste`:`box`,t.pasted=void 0,k(e.element)}onScaleWhileHeld(e){let{selection:t}=e;return this.handle&&t?(this.lift(e,!1),t.lostOutline=t.outline??t.lostOutline,this.scaledWhileHandleHeld=!0,this.scaledAt=this.heldAt,t.outline=void 0,!0):!this.grip||!t?!1:(t.hiddenWhileHeld=!t.moving,this.scaledInDrag=!0,this.scaledAt=this.heldAt,!0)}onPointerCancel(e){let{selection:t}=e;t&&this.showAfterHold(e,t)}showAfterHold(e,t){t.hiddenWhileHeld&&(t.hiddenWhileHeld=void 0,eh(e),k(e.element))}getScaleShift({width:e,height:t}){return this.scaledInDrag?{x:Math.floor(e/2),y:Math.floor(t/2)}:{x:0,y:0}}showStretch(e,t,n){let{element:r,selection:i}=n;if(!i||!this.handle)return;let a=this.getStretchedBox(this.getHeldBox(i,n),this.handle,e,t);i.outline=a,r?.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0})),Su(a.width,a.height,r),r?.dispatchEvent(new CustomEvent(`selection-move`,{bubbles:!0,composed:!0}))}endStretch(e,t,n,r){let{element:i,selection:a}=n,o=this.handle;if(this.handle=void 0,vh(n),!a||!o)return;let s=!!a.outline||this.scaledWhileHandleHeld||!this.isAtPress(r),c=this.getStretchedBox(this.getHeldBox(a,n),o,e,t),l=c.x===a.x&&c.y===a.y&&c.width===a.width&&c.height===a.height;a.outline=void 0,a.lostOutline=void 0;let u=!a.pixels;this.lift(n,!1),a.hidden=void 0,s&&!l&&(bm(n,c),a.liftedWithStep||=u),Cu(i),k(i)}getHeldBox(e,t){let n=this.handleBox??e,r=this.handleScroll??{x:0,y:0},i=Es(t),{magnifierSize:a}=t;return{...n,x:n.x+Math.round((i.x-r.x)/a),y:n.y+Math.round((i.y-r.y)/a)}}getStretchedBox({x:e,y:t,width:n,height:r},{horizontal:i,vertical:a},o,s){let c=e+n,l=t+r;return i===`right`?c=Math.max(o,e+1):i===`left`&&(e=Math.min(o,c-1)),a===`bottom`?l=Math.max(s,t+1):a===`top`&&(t=Math.min(s,l-1)),{x:e,y:t,width:c-e,height:l-t}}isAtPress(e){return bh(this.pressPosition,e)}onScreen(e,t,{magnifierSize:n},r){return r??{x:e*n,y:t*n}}hit({magnifierSize:e,selection:t},n){if(t)return wa(Sa(t,e),n)}getEndPosition(e,t,{canvas:n}){return n?{x:Math.max(0,Math.min(n.width-1,e)),y:Math.max(0,Math.min(n.height-1,t))}:{x:e,y:t}}};function Sh({selection:e}){return e?{x:e.x,y:e.y,width:e.width,height:e.height}:void 0}function Ch({x:e,y:t,width:n,height:r}){return{x:e+n-1,y:t+r-1}}function wh({x:e,y:t},{width:n,height:r},i){let a=e+n>i.width?e-n:e,o=t+r>i.height?i.height-r:t;return{x:Math.max(0,Math.min(a,i.width-n)),y:Math.max(0,o)}}var Th=class extends xh{onFinish(e){return this.corners=void 0,super.onFinish(e)}onCancel(e){return this.corners=void 0,super.onCancel(e)}beginArea(e,t){this.corners=[{x:e,y:t}]}dragArea(e,t,n){let r=this.getPath(n);if(!r)return;let i=this.getCorner(e,t,n),a=Eh(r,i);a&&sm(a,i,n),xu(r[0],i,n.element,!0)}endArea(e,t,n){let r=this.getPath(n);if(this.corners=void 0,!r)return;Eh(r,this.getCorner(e,t,n));let i=function(e){let t=e.map(({x:e})=>e),n=e.map(({y:e})=>e),r=Math.min(...t)-1,i=Math.min(...n)-1,a=Math.max(...t)+2-r,o=Math.max(...n)+2-i;return{x:r,y:i,width:a,height:o,mask:am(e,a,o),path:e}}(r);return this.opensMenu&&r.length===1&&(i.copyMask=Uint8Array.from([0,0,0,0,1,1,0,1,1])),eg(i,n),i}getMenuPointAfterArea({selection:e}){return e?Ch(e):void 0}getPath({canvas:e}){let t=this.corners?.[0];return t&&(!e||t.x>=0&&t.y>=0&&t.x<e.width&&t.y<e.height)?this.corners:void 0}getCorner(e,t,{canvas:n}){return n?{x:Math.max(0,Math.min(n.width,e)),y:Math.max(0,Math.min(n.height,t))}:{x:e,y:t}}};function Eh(e,t){let n=e[e.length-1];if(t.x!==n.x||t.y!==n.y)return e.push(t),n}function eg({x:e,y:t,width:n,height:r},{history:i}){i?.hasHeldPixels()&&(i.leaveOutPixels({x:e,y:t,width:n+1,height:r+1}),i.keepLeftPixels())}var tg=class extends Ef{constructor(...e){super(...e),this.isPressed=!1}onPointerDown(e,t,n,r){this.isPressed=!0,super.onPointerDown(e,t,n,r)}onPointerUp(){return this.isPressed=!1,super.onPointerUp()}onCancel(){return this.isPressed=!1,!1}keepsMarkInMenuMode(){return!0}onPointerHover(e,t,{canvas:n,element:r,eraserSize:i,colors:a,history:o}){if(!n)return;let s=e>=0&&e<n.width&&t>=0&&t<n.height,[c,l,u]=this.getFillRectArgs(e,t,i),d=s?{x:c,y:l,size:u,color:a.secondary}:void 0;s&&!this.isPressed&&o&&o.leaveOutPixels({x:c,y:l,width:u,height:u}),r?.dispatchEvent(new CustomEvent(`tool-cursor`,{detail:d,bubbles:!0,composed:!0}))}getFillRectArgs(e,t,n){let r=Math.floor(n/2);return[e-r,t-r,n,n]}getStepBoxMargin({eraserSize:e}){return 2*e}getStroke(e,t,{eraserSize:n}){return sp(e,t,{type:`square`,size:n})}paint(e,{stroke:t,fill:n},r){let{context:i}=r;i&&(t.key===`primary`?(i.fillStyle=n.value,xf(e,i)):function(e,t,n,r){let i=new Map;for(let t of rg(e,r.canvas)){let e=Math.floor(t.y/ng),n=i.get(e);n?n.push(t):i.set(e,[t])}for(let e of i.values())ig(e,t,n,r)}(e,gu(n.value,r),gu(t.value,r),i))}},ng=64;function rg(e,{width:t,height:n}){return e.flatMap(e=>{let r=Math.max(e.x,0),i=Math.min(e.x+e.width,t),a=Math.min(e.y+e.height,n),o=[];for(let t=Math.max(e.y,0);t<a&&r<i;t++)o.push({x:r,y:t,width:i-r,height:1});return o})}function ig(e,t,n,r){let i=Math.min(...e.map(({x:e})=>e)),a=Math.min(...e.map(({y:e})=>e)),o=Math.max(...e.map(e=>e.x+e.width))-i,s=Math.max(...e.map(({y:e})=>e))+1-a,c=r.getImageData(i,a,o,s),{data:l}=c;for(let r of e)for(let e=r.x;e<r.x+r.width;e++){let s=4*((r.y-a)*o+(e-i)),c=t(e,r.y);if(l[s]===c.r&&l[s+1]===c.g&&l[s+2]===c.b){let{r:t,g:i,b:a}=n(e,r.y);l[s]=t,l[s+1]=i,l[s+2]=a}}r.putImageData(c,i,a)}function ag(e){return((e+3)%8+8)%8<4}function og(e,t){let n=Math.min(e.x,t.x),r=Math.max(e.x,t.x),i=Math.min(e.y,t.y),a=Math.max(e.y,t.y),o=new Map,s=(e,t)=>{let n=`${e},${t}`;o.has(n)?o.delete(n):o.set(n,{x:e,y:t})};for(let e=n;e<r;e++)ag(e)&&(s(e,i),s(e,a));for(let e=i;e<=a;e++)ag(e)&&s(r,e);let[c,l]=[i+2,a-1];for(let e=Math.min(c,l+1);e<=Math.max(l,c-1);e++)ag(e)&&s(n,e);return[...o.values()]}function sg({x:e,y:t},n,r,i,a){return e>=n&&t>=r&&e<n+i&&t<r+a}function cg(e){e.view.textToolbar=e.text.showToolbar&&e.text.active}var lg={width:343,height:51},ug=55;function dg({x:e,y:t},n){let{width:r,height:i}=lg;return n.x<e+r&&e<n.x+n.width&&n.y<t+i&&t<n.y+n.height}function fg(e,t,n=0){let r={x:e.x,y:Math.max(n,e.y)};return dg(r,t)?{x:r.x,y:t.y-ug}:r}var pg={x:11,y:0};function mg({x:e,y:t},n){return e+lg.width<=n.x||e>=n.x+n.width||t>=n.y+n.height}function hg(e,{picture:t,app:n},r){let i={x:n.x+pg.x,y:n.y+pg.y},a=e.fontsWindow;e.fontsWindow=fg(a&&!mg(a,r)?a:i,{x:t.x+(e.x??0),y:t.y+(e.y??0),width:e.width??0,height:e.height??0},r.y)}function gg(e,t){let n=t??{x:0,y:0,...e};return yg(n.y+n.height,e.height)}function _g({y:e,height:t},n,r,i,a){let o=r*i;if(o<=t)return t;let s=t+Math.ceil((o-t)/i)*i;return e+s<=a?s:r>n&&r>1?void 0:t}function vg(e,t,n){let r=n??{x:0,y:0,...t},i=(e,t,n,r)=>Math.max(t,Math.min(n,r,e));return{x:i(e.x,r.x,r.x+r.width,t.width-1),y:i(e.y,r.y,r.y+r.height,t.height-1)}}function yg(e,t){return e>=t?t+1:e}function bg(e,t,n,r){let i=Math.min(e,t),a=Math.max(Math.abs(t-e),n);return[i,Math.min(a,r-i)]}function xg(e){let{active:t,x:n,y:r,width:i,height:a}=e;if(t&&n!==void 0&&r!==void 0&&i!==void 0&&a!==void 0)return{x:n,y:r,width:i,height:a}}function Sg(e,t){return e<t+3}function Cg({width:e,height:t},n,r,i){let a=!Sg(e,n)&&t>=r,o=i!==void 0&&i.width>=1&&i.height>=8;return a||o}function wg({y:e,height:t},n,r){return Math.max(t,Math.floor((r-e)/n)*n)}function Tg(e,t,n){let{x:r,y:i,width:a,height:o}=e,s=Math.floor(n.x/t),c=Math.floor(n.y/t);return s>=r&&s<r+a&&c>=i&&c<i+o?void 0:wa(Sa(e,t),n)}function Eg(e,{horizontal:t,vertical:n},r,i,a,o){let[s,c]=n_(e.x,e.width,t,r.x,i.width,[a.x,e_(a.x+a.width,o.width)]),[l,u]=n_(e.y,e.height,n,r.y,i.height,[a.y,e_(a.y+a.height,o.height)]);return{x:s,y:l,width:c,height:u}}function e_(e,t){return e<t?e-3:t}function t_(e,t,n,r,i){let a=e+n;return n>0?Math.min(a,Math.max(e,i-t)):n<0?Math.max(a,Math.min(e,r)):e}function n_(e,t,n,r,i,[a,o]){if(n===`left`||n===`top`){let n=e+t,o=Math.max(e+r,Math.min(e,a)),s=Math.min(o,n-i);return[s,n-s]}if(n===`right`||n===`bottom`){let n=Math.min(t+r,Math.max(t,o-e));return[e,Math.max(n,i)]}return[e,t]}function r_(e){let t=`"`;for(let n of e){let e=n.codePointAt(0)??0;t+=e===0?`�`:e<=31||e===127?`\\${e.toString(16)} `:n===`"`||n===`\\`?`\\${n}`:n}return`${t}"`}var i_=1e3,a_={ascent:.9,descent:.2};function o_(e){return Math.round(e*4/3)+3}function s_({font:e,bold:t,italic:n},r){return`${n?`italic `:``}${t?`bold `:``}${r}px ${r_(e)}`}function c_(e,t){e.font=s_(t,i_);let n=e.measureText(``),r=(n.fontBoundingBoxAscent??a_.ascent*i_)/i_,i=(n.fontBoundingBoxDescent??a_.descent*i_)/i_,a=o_(t.size),o=function(e,t,n){let r=t+n;if(Number.isNaN(r)||r<.01)return Math.max(1,Math.floor(e));let i=r=>Math.round(t*r)+Math.round(n*r)<=e,a=Math.floor(e/(t+n))+1;for(;a>1&&!i(a)&&a-1<a;)a--;return Math.max(1,a)}(a,r,i);return{font:s_(t,o),pixels:o,pitch:a,baseline:Math.round(r*o)}}var l_={a:64,b:14,c:27,d:35,e:100,f:20,g:14,h:42,i:63,j:3,k:6,l:35,m:20,n:56,o:56,p:17,q:4,r:49,s:56,t:71,u:31,v:10,w:18,x:3,y:18,z:2," ":166};function u_(e,t){e.font=c_(e,t).font;let n=Object.entries(l_).reduce((t,[n,r])=>t+e.measureText(n).width*r,0);return Math.round(n/1e3)}var d_=class{onPointerDown(e,t,n,r,i){let a=xg(n.text),o=a&&this.hitFrame(a,e,t,n,i);a&&o?this.boxDrag={handle:o,press:{x:e,y:t},box:a}:(this.press={x:e,y:t},xu(this.press,this.press,n.element))}onPointerMove(e,t,n){if(this.boxDrag){this.dragBox(e,t,n);return}let{canvas:r,context:i,element:a,previewContext:o}=n;if(!this.press||!r)return;let s=ec(n),c=vg({x:e,y:t},r,s);(function(e,t,n,r){if(!n||!r)return;A(r);let i=Math.min(e.x,t.x),a=Math.min(e.y,t.y),o=Math.abs(t.x-e.x)+1,s=Math.abs(t.y-e.y)+1,c=Math.max(s,2),l=[{x:i,y:a,width:o,height:1},{x:i,y:a+s-1,width:o,height:1},{x:i,y:a,width:1,height:c},{x:i+o-1,y:a,width:1,height:c}].map(e=>({...e,data:n.getImageData(e.x,e.y,e.width,e.height).data}));for(let n of og(e,t)){let e=l.find(({x:e,y:t,width:r,height:i})=>sg(n,e,t,r,i)),{width:t,height:i}=r.canvas;if(e&&sg(n,0,0,t,i)){let t=4*(n.x-e.x+(n.y-e.y)*e.width),[i,a,o]=e.data.slice(t,t+3);rm(r,`rgb(${255-i} ${255-a} ${255-o})`),r.fillRect(n.x,n.y,1,1)}}})(this.press,c,i,o),xu(this.press,c,a)}onPointerUp(e,t,n){if(this.boxDrag)return this.dragBox(e,t,n),this.boxDrag=void 0,!1;let{canvas:r,element:i,previewContext:a,text:o}=n;A(a);let s=this.press;if(this.press=void 0,!s||!r||!a)return;let c=ec(n);xu(s,vg({x:e,y:t},r,c),i);let l=function(e,t,n,r,i){let a=i??{x:0,y:0,...r},[o,s]=bg(e.x,Math.max(a.x,t.x),n.width,yg(a.x+a.width,r.width)),[c,l]=bg(e.y,Math.max(a.y,t.y),n.height,gg(r,a));return{x:o,y:c,width:s,height:l}}(s,{x:e,y:t},function(e,t){return{width:5*u_(e,t),height:c_(e,t).pitch}}(a,o),r,c),u=function(e,t,n,r){let i=r??{x:0,y:0,...n},a=(e,t,n,r)=>Math.abs(Math.max(n,Math.min(n+r-1,t))-e);return{width:a(e.x,t.x,i.x,i.width),height:a(e.y,t.y,i.y,i.height)}}(s,{x:e,y:t},r,c);Object.assign(o,l,{active:!0,reach:u}),this.made={width:l.width,height:l.height};let d=S(i),f=d?ra(d):void 0,p=oa(d),m=({left:e,top:t})=>f?Ei({x:e,y:t},f):{x:e,y:t};hg(o,{picture:m(r.getBoundingClientRect()),app:m(d?.getBoundingClientRect()??{left:0,top:0})},f?ta(p,f):p),cg(n),k(i)}onDragCancel({element:e,previewContext:t,text:n}){return this.boxDrag?(Object.assign(n,this.boxDrag.box),this.boxDrag=void 0,k(e)):(this.press=void 0,A(t),Cu(e)),!0}keepsDragOnOtherButton(){return!!this.boxDrag}getCursor(e,t,n,r){let i=xg(n.text),a=this.boxDrag?.handle??(i&&this.hitFrame(i,e,t,n,r));return a&&(Ca(a)?`default`:Ta(a))}hitFrame(e,t,n,{magnifierSize:r},i){return Tg(e,r,i??{x:t*r,y:n*r})}dragBox(e,t,n){let{element:r,text:i}=n,a=this.boxDrag;if(!a)return;let o={x:e-a.press.x,y:t-a.press.y},s=ec(n),{width:c=a.box.width,height:l=a.box.height}=i,u=Ca(a.handle)?function(e,t,n){return{...e,x:t_(e.x,e.width,t.x,n.x,n.x+n.width),y:t_(e.y,e.height,t.y,n.y,n.y+n.height)}}({...a.box,width:c,height:l},o,s):Eg(a.box,a.handle,o,this.made??a.box,s,n.canvas??s);Object.assign(i,u),k(r)}onFinish({element:e}){return e?.endText?.(),!1}};function f_({element:e}){return e?.isPointerHeld??!1}var p_=[1,2,4,6,8];function m_(e,t,n){return Math.max(0,Math.min(n-t,e-Math.floor(t/2)))}function h_(e,t){let n=e.magnifierSize;e.magnifierSize=t,dl(e,n),t!==1&&(e.previousMagnifierSize=t)}function g_({element:e},t){e?.dispatchEvent(new CustomEvent(`scroll-picture`,{detail:t,bubbles:!0,composed:!0}))}function __(e){let t=e.magnifierSize;e.magnifierSize=1,dl(e,t),e.previousMagnifierSize=4,g_(e,{x:0,y:0})}var v_=class{onPointerHover(e,t,n){y_(n,f_(n)?void 0:this.getFrame({x:e,y:t},n))}keepsPressPosition(){return!0}onPointerDown(e,t,n){if(y_(n,void 0),n.magnifierSize!==1){h_(n,1),k(n.element);return}let r=this.getFrame({x:e,y:t},n);r&&(g_(n,{x:r.x+1,y:r.y+1}),h_(n,n.previousMagnifierSize),k(n.element))}onPointerUp(e,t,n){this.chooseToolBefore(n)}onDragCancel(e,t,n=!1){return e.tool.instance===this&&(n||e.history?.loseLastStep(),this.chooseToolBefore(e)),!0}onEscape(e,t){t&&this.chooseToolBefore(e)}chooseToolBefore(e){e.tool=e.previousEditingTool,k(e.element)}getFrame(e,{canvas:t,element:n,magnifierSize:r,previousMagnifierSize:i}){let a=n?.viewSize;if(!t||!a||r!==1)return;let{width:o,height:s}=t;return e.x>=0&&e.x<o&&e.y>=0&&e.y<s?function(e,t,n,r){let i=Math.min(n.width,Math.floor(t.width/r)),a=Math.min(n.height,Math.floor(t.height/r));return{x:m_(e.x,i,n.width),y:m_(e.y,a,n.height),width:i,height:a}}(e,a,{width:o,height:s},i):void 0}};function y_({element:e},t){e?.dispatchEvent(new CustomEvent(`magnifier-frame`,{detail:t??null,bubbles:!0,composed:!0}))}var b_={tooltip:`Free-Form Select`,helpText:`Selects a free-form part of the picture to move, copy, or edit.`,imagePosition:`0 0`,instance:new Th,cursor:j.cross},x_={tooltip:`Select`,helpText:`Selects a rectangular part of the picture to move, copy, or edit.`,imagePosition:`-16px 0`,instance:new xh,cursor:j.cross},S_={tooltip:`Eraser/Color Eraser`,helpText:`Erases a portion of the picture, using the selected eraser shape.`,imagePosition:`-32px 0`,instance:new tg,cursor:`none`,size:`eraser`},C_={tooltip:`Fill With Color`,helpText:`Fills an area with the current drawing color.`,imagePosition:`-48px 0`,instance:new op,cursor:j.fill},w_={tooltip:`Pick Color`,helpText:`Picks up a color from the picture for drawing.`,imagePosition:`-64px 0`,instance:new Cl,cursor:j.pipette},T_={tooltip:`Magnifier`,helpText:`Changes the magnification.`,imagePosition:`-80px 0`,instance:new v_,cursor:j.magnifier},E_={tooltip:`Pencil`,helpText:`Draws a free-form line one pixel wide.`,imagePosition:`-96px 0`,instance:new np,cursor:j.pencil,size:`pencil`},e1={tooltip:`Brush`,helpText:`Draws using a brush with the selected shape and size.`,imagePosition:`-112px 0`,instance:new up,cursor:j.dottedCross,size:`brush`},t1={tooltip:`Airbrush`,helpText:`Draws using an airbrush of the selected size.`,imagePosition:`-128px 0`,instance:new Sl,size:`airbrush`,cursor:j.airbrush},n1={tooltip:`Text`,helpText:`Inserts text into the picture.`,imagePosition:`-144px 0`,instance:new d_,cursor:j.cross},r1={tooltip:`Line`,helpText:`Draws a straight line with the selected line width.`,imagePosition:`-160px 0`,instance:new Ep,cursor:j.cross,size:`line-width`},i1={tooltip:`Curve`,helpText:`Draws a curved line with the selected line width.`,imagePosition:`-176px 0`,instance:new bp,cursor:j.cross,size:`line-width`},a1={tooltip:`Rectangle`,helpText:`Draws a rectangle with the selected fill style.`,imagePosition:`-192px 0`,instance:new Cp,cursor:j.cross,size:`line-width`},o1={tooltip:`Polygon`,helpText:`Draws a polygon with the selected fill style.`,imagePosition:`-208px 0`,instance:new Cd,cursor:j.cross,size:`line-width`},s1={tooltip:`Ellipse`,helpText:`Draws an ellipse with the selected fill style.`,imagePosition:`-224px 0`,instance:new wp,cursor:j.cross,size:`line-width`},c1={tooltip:`Rounded Rectangle`,helpText:`Draws a rounded rectangle with the selected fill style.`,imagePosition:`-240px 0`,instance:new Tp,cursor:j.cross,size:`line-width`},l1=[b_,x_,S_,C_,w_,T_,E_,e1,t1,n1,r1,i1,a1,o1,s1,c1];function u1(e){return![b_,x_,n1,w_,T_].includes(e)}var d1=`untitled`;function f1(){return{started:0,inFlight:0,finished:0}}function p1(){return{lineWidth:1,colors:{...wl},blackAndWhite:!1,palette:[...Tl],customColors:[...eu],selectedPaletteIndex:0,previewColor:null,drawOpaque:!1,pencilSize:1,eraserSize:8,magnifierSize:1,previousMagnifierSize:4,showGrid:!1,brush:{type:`circle`,size:4},airbrushSize:9,fillStyle:{stroke:!0,fill:!1},tool:E_,previousEditingTool:E_,shiftKey:!1,ctrlKey:!1,boxPress:{shift:!1},lastLift:{},selection:null,view:{statusBar:!0,textToolbar:!1,thumbnail:ul(),...rl(),...ml()},document:function(){let e=!1,t=0;return{title:d1,generation:0,saves:f1(),get dirty(){return e},set dirty(n){n&&t++,e=n},get changes(){return t}}}(),text:{active:!1,font:`Arial`,size:12,showToolbar:!0,bold:!1,italic:!1,underline:!1},element:null,previewCanvas:null,previewContext:null,canvas:null,context:null,history:null}}var M=p1();function m1(e,t){return t.includes(e)?`app`:function(e,t){let n=e.getRootNode().host;for(;n&&n!==t;)n=n.getRootNode().host;return!!n}(e,t[0])?`around`:`outside`}function h1(e,t){let n=S(e);if(!n)return()=>void 0;let r=new WeakSet,i=e=>{r.add(e),t(e,!0)},a=e=>{let i=m1(n,e.composedPath());i!==`app`&&(i===`outside`?t(e,!1):setTimeout(()=>{r.has(e)||t(e,!1)},0))};return n.addEventListener(`pointerdown`,i,!0),document.addEventListener(`pointerdown`,a,!0),()=>{n.removeEventListener(`pointerdown`,i,!0),document.removeEventListener(`pointerdown`,a,!0)}}function g1(e,t,n,r=window){let i=S(e),a=new WeakSet,o=new WeakSet,s=e=>{!i||m1(i,e.composedPath())!==`around`?n(e,!1):(a.add(e),setTimeout(()=>{o.has(e)||n(e,!0)},0))},c=e=>{a.has(e)&&(o.add(e),n(e,!1))};return r.addEventListener(t,s,!0),i?.addEventListener(t,c,!0),()=>{r.removeEventListener(t,s,!0),i?.removeEventListener(t,c,!0)}}function _1({instance:e,entries:t},n){return!!(t||e&&(!e.canExecute||e.canExecute(n)))}function v1(e,t,{key:n,ctrlKey:r,metaKey:i},a){switch(n){case`ArrowDown`:return y1(e,t,1);case`ArrowUp`:return y1(e,t,-1);case`Enter`:return b1(e[t],t,a);case`Escape`:case`Alt`:case`F10`:return{type:`close`}}if(n.length!==1||r||i)return{type:`none`};let o=e.some(e=>!(`separator`in e)&&e.mnemonic),s=o?({mnemonic:e})=>e??``:({caption:e})=>e.charAt(0),c=e.flatMap((e,t)=>!(`separator`in e)&&s(e).toLowerCase()===n.toLowerCase()?[t]:[]);return!o&&c.length>1?{type:`close`}:c.length===0?{type:`none`}:b1(e[c[0]],c[0],a)}function y1(e,t,n){let r=e.length,i=t<0&&n<0?r:t;for(let t=0;t<r;t++)if(i=(i+n+r)%r,!(`separator`in e[i]))return{type:`highlight`,index:i};return{type:`none`}}function b1(e,t,n){return e&&!(`separator`in e)&&n(e)?{type:`choose`,index:t}:{type:`close`}}function N(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var x1=new Set,S1=class extends _{static get styles(){return o`
      :host {
        display: contents;
      }
    `}constructor(){super(),this.entries=[],this.drawingContext=M,this.showShortcuts=!1,this.highlight=-1,this.isSelectionMenu=!1,this.previousFocus=null,this.heldButtons=0,this.keyDownListener=e=>this.onKeyDown(e),this.pointerDownListener=e=>this.onPointerDown(e),this.buttonsListener=e=>this.followButtons(e),this.resizeListener=()=>this.close(),this.addEventListener(`action-executed`,()=>this.close()),this.addEventListener(`contextmenu`,e=>e.preventDefault())}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this.keyDownListener,!0),this.stopListeningToPresses=g1(this,`pointerdown`,this.pointerDownListener),window.addEventListener(`pointermove`,this.buttonsListener,!0),window.addEventListener(`pointerup`,this.buttonsListener,!0),window.addEventListener(`resize`,this.resizeListener),this.stopFollowingActivity=ci(e=>{e!==`press`&&!C(this)&&this.close()})}disconnectedCallback(){super.disconnectedCallback(),x1.delete(this),window.removeEventListener(`keydown`,this.keyDownListener,!0),this.stopListeningToPresses?.(),window.removeEventListener(`pointermove`,this.buttonsListener,!0),window.removeEventListener(`pointerup`,this.buttonsListener,!0),window.removeEventListener(`resize`,this.resizeListener),this.stopFollowingActivity?.()}willUpdate(e){e.has(`position`)&&(this.place=this.position)}render(){let e=this.place;if(!e)return h``;let t=h`<paint-menu
      ?hideShortcuts="${!this.showShortcuts}"
      ?leftClickStopsRightChoice="${this.isSelectionMenu}"
      .highlighted="${this.highlight}"
      .label="${this.label}"
      .entries="${this.entries}"
      .drawingContext="${this.drawingContext}"
      style="${E({position:`fixed`,left:`${e.x}px`,top:`${e.y}px`})}"
    ></paint-menu>`;return h`${gc(this.position,t)}`}updated(e){this.position?x1.add(this):x1.delete(this),e.has(`position`)&&!this.position&&(this.previousFocus=null),this.keepOnScreen(),e.has(`position`)&&this.position&&this.takeFocus()}async takeFocus(){let{menu:e}=this;await e?.updateComplete,e?.isConnected&&(this.previousFocus=br(),e.takeFocus())}restoreFocus(){let e=this.previousFocus;this.previousFocus=null,this.menu?.matches(`:focus-within`)&&e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}async keepOnScreen(){let{menu:e}=this;await e?.updateComplete;let{position:t,place:n}=this;if(!e?.isConnected||!t||!n)return;let{width:r,height:i}=e.getBoundingClientRect(),a=wh(t,{width:r,height:i},{width:window.innerWidth,height:window.innerHeight});(a.x!==n.x||a.y!==n.y)&&(this.place=a)}onKeyDown(e){this.position&&this.menu&&C(this)&&(e.preventDefault(),e.stopImmediatePropagation(),this.isSelectionMenu&&this.heldButtons&2||this.menu.handleKey(e)&&this.close())}followButtons(e){this.heldButtons=e.pointerType===`mouse`?e.buttons:0}onPointerDown(e){this.followButtons(e),this.position&&this.menu&&!e.composedPath().includes(this.menu)&&this.close()}close(){this.position&&(this.restoreFocus(),this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`close-context-menu`,{bubbles:!0,composed:!0})))}};N([y({attribute:!1})],S1.prototype,`entries`,void 0),N([y({attribute:!1})],S1.prototype,`drawingContext`,void 0),N([y()],S1.prototype,`label`,void 0),N([y({type:Boolean})],S1.prototype,`showShortcuts`,void 0),N([y({type:Number})],S1.prototype,`highlight`,void 0),N([y({attribute:!1})],S1.prototype,`position`,void 0),N([y({type:Boolean})],S1.prototype,`isSelectionMenu`,void 0),N([b()],S1.prototype,`place`,void 0),N([x(`paint-menu`)],S1.prototype,`menu`,void 0),S1=N([v(`paint-context-menu`)],S1);var C1=e=>{let t=e.shadowRoot?.querySelector(`div.title-bar`)?.getBoundingClientRect()??new DOMRect;return{x:t.left,y:t.top,width:t.width,height:t.height}},w1=class extends _{get waiting(){return this.waitingWindow}set waiting(e){(function(e,t){let n=e=>e?.getRootNode()?.host,r=n(e);r&&function(e){bi.delete(e)}(r);let i=n(t);i&&function(e){bi.add(e)}(i)})(this.waitingWindow,e),this.waitingWindow=e}static get styles(){return o`
      :host {
        position: fixed;
        inset: 0;
        z-index: calc(var(--z-index-dialog) + 2);
        pointer-events: none;
      }

      div.catcher {
        position: fixed;
        inset: 0;
        pointer-events: auto;
        touch-action: none;
      }

      paint-context-menu {
        pointer-events: auto;
      }
    `}constructor(){super(),this.highlight=-1,this.opener=`pointer`,this.focusBefore=null,this.addEventListener(`set-help-text`,e=>e.stopPropagation())}connectedCallback(){super.connectedCallback(),this.stopFollowingActivity=ci(e=>{e!==`press`&&!C(this)&&this.leave()})}disconnectedCallback(){super.disconnectedCallback(),this.stopFollowingActivity?.()}leave(){(this.moving||this.sizing)&&this.follow({type:`key`,key:`Escape`}),this.onMenuClosed(),this.waiting=void 0}render(){let e=this.target,t=e?this.getEntries(e):[];return h`${this.renderCatcher()}
      <paint-context-menu
        showShortcuts
        .label="${e?.caption??``}"
        .entries="${t}"
        .position="${this.menuPosition}"
        .highlight="${this.highlight}"
        @close-context-menu="${this.onMenuClosed}"
      ></paint-context-menu>`}renderCatcher(){let{moving:e,sizing:t}=this;return!e&&!t?h``:h`<div
      class="catcher"
      style="${E({cursor:e?uo(e.state):fo(t.state)})}"
      @pointermove="${e=>this.follow({type:`move`,point:T1(e)})}"
      @pointerdown="${e=>{e.preventDefault(),this.follow({type:`press`})}}"
      @contextmenu="${e=>e.preventDefault()}"
    ></div>`}getEntries(e){return function(e,t){return[no,...e?[ro]:[],...t?[io]:[]]}(e.hasAttribute(`tool`)&&(e.hasAttribute(`sizable`)||e.hasAttribute(`bar`)),!e.closeDisabled).map(({command:t,caption:n,mnemonic:r,shortcut:i,isDefault:a})=>({caption:n,mnemonic:r,shortcut:i,isDefault:a,helpText:``,instance:{execute:()=>this.run(e,t)}}))}pressTitle(e){this.pressed=e}releaseTitle(e,t){let n=this.pressed===e;this.pressed=void 0,n&&this.open(e,t,`pointer`)}forgetPress(){this.pressed=void 0}isOpenFor(e){return!!this.menuPosition&&this.target===e}open(e,t,n){let r=this.getRootNode();w(this)||r.querySelector(`paint-menu-bar`)?.close(),this.waiting=void 0,this.target=e,this.opener=n,this.highlight=n===`key`?0:-1,this.focusBefore=br(),this.menuPosition={...t}}openByKey(e){this.open(e,ao(C1(e)),`key`)}handleKey(e){if(this.moving||this.sizing)return this.follow({type:`key`,key:e.key}),!0;if(this.menuPosition){if((this.renderRoot.querySelector(`paint-context-menu`)?.shadowRoot?.querySelector(`paint-menu`))?.handleKey(e)){let t=this.target,n=function(e,t){return e===`key`&&t===`Escape`}(this.opener,e.key);this.onMenuClosed(),this.waiting=n?t:void 0}return!0}let t=this.waiting;if(t){let n=function(e){return so.has(e)?`reopen`:co.has(e)?`wait`:`end`}(e.key);return this.waiting=n===`wait`?t:void 0,t.isConnected&&n===`reopen`&&this.openByKey(t),t.isConnected}return!1}endWaiting(e){e!==1&&e!==2&&(this.waiting=void 0)}onMenuClosed(){if(!this.menuPosition)return;this.menuPosition=void 0,this.highlight=-1;let e=this.focusBefore;this.focusBefore=null,this.matches(`:focus-within`)&&e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}run(e,t){if(t===`close`)e.onClose();else if(t===`move`){let t=C1(e),n={x:Math.floor(t.x+t.width/2),y:Math.floor(t.y+t.height/2)};this.moving={window:e,from:e.getPlace(),holdFrom:n,state:function(e){return{hold:e,following:!1}}(n)}}else this.sizing={window:e,from:e.sizer?.getBox(),state:{handle:{horizontal:`middle`,vertical:`middle`},by:{x:0,y:0},mouseMoved:!1}}}follow(e){let{moving:t,sizing:n}=this;if(t){let{state:n,end:r}=function(e,t,n){if(t.type===`press`)return{state:e,end:`keep`};if(t.type===`move`){let{point:r}=t,i=e.pointer;if(!e.following||!i)return{state:{...e,pointer:r}};let a=to({x:e.hold.x+r.x-i.x,y:e.hold.y+r.y-i.y},n);return{state:{...e,hold:a,pointer:r}}}let{key:r}=t;if(r===`Enter`||r===`Escape`)return{state:e,end:r===`Enter`?`keep`:`restore`};let i=lo[r];if(!i)return{state:e};let a=to({x:e.hold.x+i.x*9,y:e.hold.y+i.y*9},n);return{state:{...e,hold:a,following:!0}}}(t.state,e,oa(t.window)),{window:i,from:a,holdFrom:o}=t,s={x:a.x+n.hold.x-o.x,y:a.y+n.hold.y-o.y};i.setPlace(r===`restore`?a:s,!!r),this.moving=r?void 0:{...t,state:n}}else if(n){let{state:t,end:r}=function(e,t){if(t.type===`press`)return{state:e,end:`keep`};if(t.type===`move`)return{state:function(e,t){let n=e.pointer,{horizontal:r,vertical:i}=e.handle,a=n&&r!==`middle`?t.x-n.x:0,o=n&&i!==`middle`?t.y-n.y:0;return{...e,by:{x:e.by.x+a,y:e.by.y+o},mouseMoved:!0,pointer:t}}(e,t.point)};let{key:n}=t;if(n===`Enter`||n===`Escape`)return{state:e,end:n===`Enter`?`keep`:`restore`};let r=lo[n];return r?{state:function(e,t){let{handle:n,by:r}=e;return t.x?n.horizontal===`middle`?{...e,handle:{...n,horizontal:t.x<0?`left`:`right`}}:{...e,by:{...r,x:r.x+t.x*9}}:n.vertical===`middle`?{...e,handle:{...n,vertical:t.y<0?`top`:`bottom`}}:{...e,by:{...r,y:r.y+t.y*9}}}(e,r)}:{state:e}}(n.state,e);this.resize(n,t,r),this.sizing=r?void 0:{...n,state:t}}}resize({window:e,from:t},n,r){t&&e.sizer?.setBox(r===`restore`?t:dc(t,n.handle,n.by),!!r)}};N([b()],w1.prototype,`menuPosition`,void 0),N([b()],w1.prototype,`highlight`,void 0),N([b()],w1.prototype,`moving`,void 0),N([b()],w1.prototype,`sizing`,void 0),w1=N([v(`paint-window-title-menu`)],w1);var T1=({clientX:e,clientY:t})=>({x:e,y:t}),E1=[];function e0(e,t){let n=E1.indexOf(e);n>=0&&E1.splice(n,1),t&&E1.push(e)}var t0=new WeakMap,n0;function r0(e){let t=S(e)?.shadowRoot;if(!t)return;let n=t0.get(t);return n?.isConnected||(n=document.createElement(`paint-window-title-menu`),t.prepend(n),t0.set(t,n)),n0=n,n}function i0(){return n0?.isConnected?n0:void 0}var a0;addEventListener(`keydown`,e=>{let t=function(){let e=si()?.shadowRoot,t=e?t0.get(e):void 0;return t?.isConnected?t:void 0}()?.handleKey(e)??!1,n=[...E1].reverse().find(C);!t&&oo(e)&&n&&!a0?.(n)&&(r0(n)?.openByKey(n),t=!0),t&&(e.preventDefault(),e.stopImmediatePropagation())},!0),addEventListener(`pointerdown`,e=>i0()?.endWaiting(e.button),!0),addEventListener(`pointerup`,e=>{e.button===2&&i0()?.forgetPress()});function o0(e){let t=S(e??null)?.shadowRoot;return!!e&&!!t&&!!t0.get(t)?.isOpenFor(e)}function s0(e){let t=()=>e.shadowRoot?.querySelector(`paint-window`)??void 0;return{open:()=>{let e=t();e&&r0(e)?.openByKey(e)},isOpen:()=>o0(t())}}var c0=class extends _{constructor(...e){super(...e),this.keys=new Ti(this,{cancel:()=>this.onOK(),titleMenu:s0(this)})}static get styles(){return o`
      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      /*
       * Measured in Windows 95 Paint at True Color: the window is 348 by 283
       * pixels, its client area 342 by 258. In the client area: the icon at
       * (11, 11); the text from x 78, the ink of its first three lines
       * from rows 20, 36 and 52, of the line before the licensee from row
       * 101 and of the licensee's first line from row 115; a rule of 250
       * pixels at row 158; the two lines of the memory and the resources
       * from rows 171 and 192, their values from x 277; OK at (255, 224).
       * The texts are the application's own; each lies where the line of
       * the original lies that it stands for, its first row at the row
       * where the original's ink begins, which is where the ink of the
       * application's font begins.
       */
      /*
       * The lines follow each other with the measured gaps, so that a
       * larger font than the application's own moves the lines below it
       * down and makes the window larger instead of letting them overlap.
       * At the application's font, a line's box is 12 pixels high and its
       * ink begins at the box's first row.
       */
      .content {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        box-sizing: border-box;
        min-width: 342px;
        min-height: 258px;
        padding: 20px 0 11px 78px;
        white-space: nowrap;
      }

      .content > img {
        position: absolute;
        left: 11px;
        top: 11px;
      }

      .project,
      .licences {
        margin-top: 4px;
      }

      .licensed {
        margin-top: 37px;
      }

      .licence {
        margin-top: 2px;
      }

      paint-ruler {
        margin-top: 31px;
        width: 250px;
      }

      /*
       * The two values share a column that begins at x 277, as in the
       * original, or further left for both where one of them is too long
       * for the room, as the browser's storage can be. Measured in Windows
       * 95 Paint: the longer value ended at x 330, 11 pixels before the
       * client area's edge; that is where the room ends here. The second
       * row follows 9 pixels below the first. Not measured: a value too
       * long for the room after its label, which makes the rows wider
       * here.
       */
      .values {
        display: grid;
        grid-template-columns:
          minmax(max-content, 1fr)
          minmax(54px, max-content);
        row-gap: 9px;
        min-width: 253px;
        margin-top: 11px;
      }

      .row {
        display: contents;
      }

      .content > paint-button {
        align-self: flex-end;
        margin-top: 20px;
        margin-right: 12px;
      }

      a {
        color: var(--button-text);
      }
    `}async firstUpdated(e){if(super.firstUpdated(e),yr(this,e=>function(e,t,n){vr(e,t,n)}(this,e)),bn(this,`paint-button`),`storage`in navigator){let{usage:e,quota:t}=await navigator.storage.estimate();this.totalFreeMemory=t,this.freeMemoryPercentage=100-(e??1)/(t??1)*100}}render(){return h`
      <paint-window caption="About Paint" close>
        <div class="content">
          <img src="assets/icon.png" width="32" height="32" alt="" />
          <span class="name">Paint</span>
          <a
            class="project"
            href="https://github.com/christianliebel/paint"
            target="_blank"
            rel="noopener noreferrer"
            >https://github.com/christianliebel/paint</a
          >
          <a
            class="licences"
            href="3rdpartylicenses.txt"
            target="_blank"
            rel="noopener noreferrer"
            >Made possible by third-party software</a
          >
          <span class="licensed">This project is licensed under:</span>
          <span class="licence">Apache 2.0</span>
          <paint-ruler></paint-ruler>
          <div class="values">
            <span class="row memory"
              ><span>Storage Available to Paint:</span
              ><span>${this.getFreeMemoryInKB()} KB</span></span
            >
            <span class="row resources"
              ><span>System Resources:</span
              ><span>${this.getFreeMemoryPercentage()}% Free</span></span
            >
          </div>
          <paint-button tabindex="0" @click="${this.onOK}">OK</paint-button>
        </div>
      </paint-window>
    `}getFreeMemoryInKB(){if(this.totalFreeMemory===void 0)return`???`;let e=Math.round(this.totalFreeMemory/1024);return Intl.NumberFormat(`en-US`).format(e)}getFreeMemoryPercentage(){return this.freeMemoryPercentage===void 0?`???`:Math.round(this.freeMemoryPercentage)}onOK(){this.dispatchEvent(new CustomEvent(`close`))}};N([y({attribute:!1})],c0.prototype,`totalFreeMemory`,void 0),N([y({attribute:!1})],c0.prototype,`freeMemoryPercentage`,void 0),c0=N([v(`paint-dialog-about`)],c0);var l0={inches:{width:9600,height:9600},cm:{width:3790,height:3800},pels:{width:100,height:100}};function u0(e,t,n){if(t===`pels`)return`${e}`;let r=l0[t][n],i=Math.trunc((e*2e4+r)/(2*r)),a=Math.trunc(i/100),o=i%100;return o===0?`${a}`:`${a}.${o}`}function d0(e,t,n){let r=e.indexOf(`.`),i=r<0?0:f0(e.slice(r+1,r+3)),a=f0(e)*100+i;return Math.trunc(a*l0[t][n]/1e4)}function f0(e){let t=/^[ \t\n\v\f\r]*([+-]?)(\d*)/.exec(e),n=t?.[2]??``,r=Number(n||`0`);return t?.[1]===`-`?-r:r}function p0(e,t){return{unit:t,size:e,width:u0(e.width,t,`width`),height:u0(e.height,t,`height`),edited:!1}}function m0(e){return e.edited?{width:d0(e.width,e.unit,`width`),height:d0(e.height,e.unit,`height`)}:e.size}function h0(e){return[`width`,`height`].find(t=>e[t].length>5)}var g0=`paint.attributesUnit`;function _0(e=D()){try{let t=e?.getItem(g0);if(t===`inches`||t===`cm`||t===`pels`)return t}catch{}return`pels`}function v0(e,t=D()){try{t?.setItem(g0,e)}catch{}}function P(e,t){let n=t?e.indexOf(t):-1;return h`${e.substring(0,n)}<span class="mnemonic"
      >${t}</span
    >${e.substring(n+1)}`}var F=e=>e??g,y0=`edit-control`;function b0({key:e,ctrlKey:t,altKey:n,shiftKey:r,metaKey:i}){return t&&!n&&!r&&!i&&e.toLowerCase()===`a`}function x0(e){let{left:t,top:n,width:r,height:i}=e.currentTarget.getBoundingClientRect();return function(e,t,n,r){return e<2||t<2||e>=n-2||t>=r-2}(Math.floor(e.clientX-t),Math.floor(e.clientY-n),r,i)}function S0(e){x0(e)&&e.preventDefault()}function C0(e){e.currentTarget.toggleAttribute(`data-on-frame`,x0(e))}function w0(e){b0(e)&&e.preventDefault()}function T0({name:e,value:t,className:n=``,label:r,disabled:i=!1,height:a=23,onInput:o}){let s=function(e){return{top:1,right:1,bottom:Math.max(0,e-4-1-13),left:1}}(a);return h`<input
    type="text"
    class="${y0} ${n}"
    name="${e}"
    aria-label="${F(r)}"
    style="${E({height:`${a}px`,padding:`${s.top}px ${s.right}px ${s.bottom}px ${s.left}px`})}"
    .value="${t}"
    ?disabled="${i}"
    @input="${e=>o(e.target.value)}"
    @keydown="${w0}"
    @mousedown="${S0}"
    @pointermove="${C0}"
  />`}var E0=o`
  linear-gradient(var(--button-light), var(--button-light)) right 0 top 0 /
    1px 100%,
  linear-gradient(var(--button-light), var(--button-light)) left 0 bottom 0 /
    100% 1px,
  linear-gradient(var(--button-dark), var(--button-dark)) left 0 top 0 / 100%
    1px,
  linear-gradient(var(--button-dark), var(--button-dark)) left 0 top 0 / 1px
    100%
`,ev=o`
  ${E0},
  linear-gradient(var(--button-face-light), var(--button-face-light)) right 1px
    top 0 / 1px 100%,
  linear-gradient(var(--button-face-light), var(--button-face-light)) left 0
    bottom 1px / 100% 1px,
  linear-gradient(var(--button-darker), var(--button-darker)) left 0 top 1px /
    100% 1px,
  linear-gradient(var(--button-darker), var(--button-darker)) left 1px top 0 /
    1px 100%
`,tv=o`
  .edit-control {
    box-sizing: border-box;
    margin: 0;
    border: 2px solid transparent;
    border-radius: 0;
    outline: none;
    appearance: none;
    opacity: 1;
    font: inherit;
    color: black;
    -webkit-text-fill-color: currentColor;
    caret-color: black;
    cursor: text;
    background: ${ev}, white;
    background-repeat: no-repeat;
    background-origin: border-box;
    background-clip: border-box;
  }

  .edit-control[data-on-frame] {
    cursor: default;
  }

  .edit-control::selection {
    color: var(--highlight-text);
    background-color: var(--highlight);
  }

  /*
   * A press on a disabled control lands on the dialog's face, which leaves
   * the focus where it is.
   */
  .edit-control:disabled {
    color: var(--disabled-text);
    background-color: var(--button-face);
    pointer-events: none;
  }
`,nv=(e,t)=>{let n=e._$AN;if(n===void 0)return!1;for(let e of n)e._$AO?.(t,!1),nv(e,t);return!0},rv=e=>{let t,n;do{if((t=e._$AM)===void 0)break;(n=t._$AN).delete(e),e=t}while(n?.size===0)},iv=e=>{for(let t;t=e._$AM;e=t){let n=t._$AN;if(n===void 0)t._$AN=n=new Set;else if(n.has(e))break;n.add(e),sv(t)}};function av(e){this._$AN===void 0?this._$AM=e:(rv(this),this._$AM=e,iv(this))}function ov(e,t=!1,n=0){let r=this._$AH,i=this._$AN;if(i!==void 0&&i.size!==0){if(t){if(Array.isArray(r))for(let e=n;e<r.length;e++)nv(r[e],!1),rv(r[e]);else r!=null&&(nv(r,!1),rv(r))}else nv(this,e)}}var sv=e=>{e.type==_a.CHILD&&(e._$AP??=ov,e._$AQ??=av)},cv=class extends ya{constructor(){super(...arguments),this._$AN=void 0}_$AT(e,t,n){super._$AT(e,t,n),iv(this),this.isConnected=e._$AU}_$AO(e,t=!0){e!==this.isConnected&&(this.isConnected=e,e?this.reconnected?.():this.disconnected?.()),t&&(nv(this,e),rv(this))}setValue(e){if(this._$Ct.strings===void 0)this._$Ct._$AI(e,this);else{let t=[...this._$Ct._$AH];t[this._$Ci]=e,this._$Ct._$AI(t,this,0)}}disconnected(){}reconnected(){}},lv=new WeakMap,uv=va(class extends cv{render(e){return g}update(e,[t]){let n=t!==this.G;return n&&this.G!==void 0&&this.rt(void 0),(n||this.lt!==this.ct)&&(this.G=t,this.ht=e.options?.host,this.rt(this.ct=e.element)),g}rt(e){if(this.isConnected||(e=void 0),typeof this.G==`function`){let t=this.ht??globalThis,n=lv.get(t);n===void 0&&(n=new WeakMap,lv.set(t,n)),n.get(this.G)!==void 0&&this.G.call(this.ht,void 0),n.set(this.G,e),e!==void 0&&this.G.call(this.ht,e)}else this.G.value=e}get lt(){return typeof this.G==`function`?lv.get(this.ht??globalThis)?.get(this.G):this.G?.value}disconnected(){this.lt===this.ct&&this.rt(void 0)}reconnected(){this.rt(this.ct)}}),dv=new WeakSet;function fv(e){e.button!==0&&e.preventDefault();let t=e.currentTarget;fn(t.getRootNode(),t)?dv.add(t):dv.delete(t)}function pv(e){(e.detail??0)>0&&dv.has(e.currentTarget)&&e.preventDefault()}function mv(e){e.currentTarget.parentElement?.removeAttribute(`data-space-held`)}function hv({name:e,value:t,caption:n,mnemonic:r,checked:i,disabled:a=!1,height:o=16,className:s=``,label:c,goesRound:l=!0,onChange:u}){let d=function(e){return{circleLeft:1,circleTop:1,textLeft:18,textTop:Math.ceil((e-13)/2),focusLeft:17}}(o);return h`<label
    class="option-button ${s}"
    style="${E({height:`${o}px`,"--circle-left":`${d.circleLeft}px`,"--circle-top":`${d.circleTop}px`,"--text-left":`${d.textLeft}px`,"--text-top":`${d.textTop}px`,"--focus-left":`${d.focusLeft}px`})}"
    ><input
      type="radio"
      name="${e}"
      value="${t??``}"
      aria-label="${F(c)}"
      .checked="${i}"
      ?disabled="${a}"
      @change="${u}"
      @keydown="${e=>function(e,t){let n=e.currentTarget;if(e.key===` `){n.parentElement?.toggleAttribute(`data-space-held`,!0);return}if(t)return;let r=[...n.getRootNode().querySelectorAll(`input[type="radio"]`)].filter(e=>e.name===n.name&&!e.disabled);(function(e,t,n){let r=_i[e];return r===-1&&t===0||r===1&&t===n-1})(e.key,r.indexOf(n),r.length)&&e.preventDefault()}(e,l)}"
      @keyup="${e=>e.key===` `&&mv(e)}"
      @blur="${e=>{mv(e),function(e){let t=e.currentTarget;t.matches(`:active`)&&dv.add(t)}(e)}}"
      @mousedown="${fv}"
      @click="${pv}"
    /><svg class="circle" viewBox="0 0 12 12" aria-hidden="true">
      <path
        class="shadow"
        d="M4,0h4v1H4zM2,1h2v1H2zM8,1h2v1H8zM1,2h1v2H1zM0,4h1v4H0zM1,8h1v2H1z"
      />
      <path
        class="dark-shadow"
        d="M4,1h4v1H4zM2,2h2v1H2zM8,2h2v1H8zM2,3h1v1H2zM1,4h1v4H1zM2,8h1v1H2z"
      />
      <path
        class="highlight"
        d="M10,2h1v2H10zM11,4h1v4H11zM10,8h1v2H10zM2,10h2v1H2zM8,10h2v1H8zM4,11h4v1H4z"
      />
      <path
        class="light"
        d="M9,3h1v1H9zM10,4h1v4H10zM9,8h1v1H9zM2,9h2v1H2zM8,9h2v1H8zM4,10h4v1H4z"
      />
      <path
        class="inside"
        d="M4,2h4v1H4zM3,3h6v1H3zM2,4h8v4H2zM3,8h6v1H3zM4,9h4v1H4z"
      />
      <path class="dot" d="M5,4h2v1H5zM4,5h4v2H4zM5,7h2v1H5z" /></svg
    ><span class="text"
      ><span class="caption-text" ${uv(gv)}
        >${P(n,r)}</span
      ></span
    ></label
  >`}function gv(e){if(!e||_v.has(e))return;_v.add(e);let t=new ResizeObserver(()=>{let n=e.parentElement;e.isConnected?n&&(n.style.width=`${function(e){return Math.ceil(e)+2}(e.getBoundingClientRect().width)}px`):t.disconnect()});t.observe(e)}var _v=new WeakSet,vv=o`
  .option-button {
    position: relative;
    display: flex;
    box-sizing: border-box;
    width: max-content;
    white-space: nowrap;
  }

  /*
   * The dialog gives each control its least width (the measured one) and
   * its greatest (the room up to its neighbour); a caption between them
   * widens the control.
   */

  /*
   * The input lies over the whole control, and over a caption that reaches
   * past it, and takes the pointer.
   */
  .option-button input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    appearance: none;
  }

  .option-button svg.circle,
  .option-button span.text {
    pointer-events: none;
  }

  /*
   * A press on a disabled option button lands on the control, so that the
   * dialog sees it and can leave the focus where it is.
   */
  .option-button input:disabled {
    pointer-events: none;
  }

  .option-button svg.circle {
    position: absolute;
    left: var(--circle-left);
    top: var(--circle-top);
    width: 12px;
    height: 12px;
    shape-rendering: crispEdges;
  }

  .option-button path.shadow {
    fill: var(--button-dark);
  }

  .option-button path.dark-shadow {
    fill: var(--button-darker);
  }

  .option-button path.highlight {
    fill: var(--button-light);
  }

  /*
   * Measured in Windows 95 Paint at True Color: the inner ring's arc below
   * and right is the light edge colour, also when the button is greyed.
   */
  .option-button path.light {
    fill: var(--button-face-light);
  }

  .option-button path.inside {
    fill: white;
  }

  .option-button path.dot {
    fill: black;
    visibility: hidden;
  }

  .option-button input:checked ~ svg path.dot {
    visibility: visible;
  }

  .option-button input:disabled ~ svg path.inside,
  .option-button input:enabled:focus:active:hover ~ svg path.inside,
  .option-button[data-space-held] svg path.inside {
    fill: var(--button-face);
  }

  .option-button input:disabled ~ svg path.dot {
    fill: var(--button-dark);
  }

  /*
   * The text with room for the dotted rectangle of the focus around it: one
   * pixel left and right of the text, as high as the control.
   */
  .option-button span.text {
    position: relative;
    flex: 0 1 auto;
    min-width: 0;
    margin-left: var(--focus-left);
    height: 100%;
    overflow: hidden;
    box-sizing: border-box;
    padding: var(--text-top) 1px 0 calc(var(--text-left) - var(--focus-left));
    line-height: 13px;
  }

  .option-button input:disabled ~ span.text {
    color: var(--disabled-text);
    text-shadow: 1px 1px var(--disabled-text-backdrop);
  }

  /*
   * The dotted rectangle: a pattern of 2 by 2 pixels from its upper left
   * corner, cut to its edge, that turns light grey black and black light
   * grey.
   */
  .option-button span.caption-text {
    display: inline-block;
  }

  .option-button span.text::after {
    content: '';
    position: absolute;
    inset: 0;
    display: none;
    background: repeating-conic-gradient(
        transparent 0 25%,
        var(--button-face) 0 50%
      )
      0 0 / 2px 2px;
    clip-path: polygon(
      evenodd,
      0 0,
      100% 0,
      100% 100%,
      0 100%,
      0 0,
      1px 1px,
      1px calc(100% - 1px),
      calc(100% - 1px) calc(100% - 1px),
      calc(100% - 1px) 1px,
      1px 1px
    );
    mix-blend-mode: difference;
  }

  .option-button input:focus ~ span.text::after {
    display: block;
  }
`,yv=o`
  fieldset {
    box-sizing: border-box;
    margin: 0;
    padding: 0 0 0 7px;
  }

  fieldset > legend {
    line-height: 15px;
  }
`;function bv(e){return yc(e,`Please enter no more than 5 characters.`)}var xv=class extends _{constructor(...e){super(...e),this.fields=p0({width:0,height:0},`pels`),this.color=`colors`,this.keepUnit=()=>void 0,this.units=[{value:`inches`,label:`Inches`,mnemonic:`I`},{value:`cm`,label:`Cm`,mnemonic:`m`},{value:`pels`,label:`Pels`,mnemonic:`P`}],this.colors=[{value:`black-and-white`,label:`Black and white`,mnemonic:`B`},{value:`colors`,label:`Colors`,mnemonic:`l`}],this.keys=new Ti(this,{cancel:()=>this.onCancel(),titleMenu:s0(this),mnemonic:hn({w:()=>this.focusField(`width`),h:()=>this.focusField(`height`),i:()=>void this.chooseUnit(`inches`,!0),m:()=>void this.chooseUnit(`cm`,!0),p:()=>void this.chooseUnit(`pels`,!0),b:()=>this.chooseColor(`black-and-white`),l:()=>this.chooseColor(`colors`),d:()=>this.onDefault()}),onOtherKey:e=>this.onArrowKey(e)})}static get styles(){return o`
      ${vv}
      ${yv}
      ${tv}

      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      paint-window {
        width: 306px;
      }

      div.container {
        display: flex;
        margin: 11px 12px;
      }

      div.container > form {
        flex: 1;
      }

      /*
       * Measured in Windows 95 Paint: the fields are 23 pixels high, Width 45
       * pixels wide from 56 pixels right of the client area's left edge,
       * Height 51 pixels wide from 150 pixels right of it, both 11 pixels
       * below its top.
       */
      div.container > form > div.dimensions {
        display: grid;
        grid-template-columns: 44px 45px 49px 51px;
        align-items: center;
      }

      div.container > form > div.dimensions > span {
        padding-left: 2px; /* 9px; */
      }

      div.container > form > div.dimensions > .edit-control {
        width: 100%;
      }

      /*
       * Measured in Windows 95 Paint: the groups are 191 by 49 pixels, the
       * first 5 pixels below the fields and one pixel left of the row of the
       * fields, the second 6 pixels below the first, 11 pixels above the
       * dialog's lower edge; the option buttons lie 21 pixels below a
       * group's top.
       */
      div.container > form > fieldset {
        height: 49px;
        margin: 5px -1px 0;
        padding-top: 6px;
      }

      div.container > form > fieldset + fieldset {
        margin-top: 6px;
      }

      /*
       * Measured in Windows 95 Paint: the option buttons of a group lie in one
       * row of 16 pixels, Inches 51 pixels wide, Cm 41 pixels wide from 67
       * pixels right of Inches, Pels 42 pixels wide from 123 pixels right of
       * Inches; Black and white 96 pixels wide, Colors 51 pixels wide from 112
       * pixels right of it. A wider caption widens its control up to its
       * neighbour or the group's edge (the app's own, for fonts wider than the
       * original's).
       */
      div.options {
        position: relative;
        height: 16px;
      }

      div.options > .option-button {
        position: absolute;
        top: 0;
      }

      .inches {
        left: 0;
        min-width: 51px;
        max-width: 67px;
      }

      .cm {
        left: 67px;
        min-width: 41px;
        max-width: 56px;
      }

      .pels {
        left: 123px;
        min-width: 42px;
        max-width: 57px;
      }

      .black-and-white {
        left: 0;
        min-width: 96px;
        max-width: 112px;
      }

      .colors {
        left: 112px;
        min-width: 51px;
        max-width: 68px;
      }

      div.container > div.buttons {
        display: flex;
        flex-direction: column;
        margin-left: 12px;
      }

      div.container > div.buttons paint-button + paint-button {
        margin-top: 5px;
      }

      div.container > div.buttons paint-button:last-of-type {
        margin-top: 6px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}firstUpdated(e){super.firstUpdated(e),yr(this,e=>_r(this,e)),this.updateComplete.then(()=>requestAnimationFrame(()=>this.focusField(`width`)))}render(){return h` <paint-window
      caption="Attributes"
      help
      close
      @mousedown="${yn}"
    >
      <div class="container">
        <form>
          <div class="dimensions">
            <span>${P(`Width:`,`W`)}</span>
            ${this.renderField(`width`)}
            <span>${P(`Height:`,`H`)}</span>
            ${this.renderField(`height`)}
          </div>

          <fieldset>
            <legend>Units</legend>
            <div
              class="options"
              @paint-deferred-click="${this.onDeferredClick}"
              @click="${this.onUnitClick}"
              @keyup="${this.onUnitSpace}"
            >
              ${this.units.map(({value:e,label:t,mnemonic:n})=>hv({name:`unit`,value:e,caption:t,mnemonic:n,className:e,checked:(this.dotUnit??this.fields.unit)===e,onChange:()=>void this.chooseUnit(e)}))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Colors</legend>
            <div class="options">
              ${this.colors.map(({value:e,label:t,mnemonic:n})=>hv({name:`color`,value:e,caption:t,mnemonic:n,className:e,goesRound:!1,checked:this.color===e,onChange:()=>this.color=e}))}
            </div>
          </fieldset>
        </form>

        <div class="buttons">
          <paint-button @click="${this.onOk}" tabindex="0">OK</paint-button>
          <paint-button @click="${this.onCancel}" tabindex="0"
            >Cancel
          </paint-button>
          <paint-button @click="${this.onDefault}" tabindex="0"
            >${P(`Default`,`D`)}
          </paint-button>
        </div>
      </div>
    </paint-window>`}renderField(e){return T0({name:e,value:this.fields[e],onInput:t=>this.fields=function(e,t,n){return{...e,[t]:n,edited:!0}}(this.fields,e,t)})}async chooseUnit(e,t=!1,n){this.dotUnit=n;let r=function(e,t){return t!==e.unit&&e.edited?h0(e):void 0}(this.fields,e);r?await this.showTooLongMessage(1,async()=>{this.fields=function(e,t){return p0(e.size,t)}(this.fields,e),await this.updateComplete;let t=this.getField(r);t?.focus(),t?.setSelectionRange(0,0)}):(this.fields=function(e,t){return t===e.unit?e:p0(m0(e),t)}(this.fields,e),await this.updateComplete,t&&this.shadowRoot?.querySelector(`input[value="${e}"]`)?.focus())}async showTooLongMessage(e,t){await this.keys.showMessage(async()=>{await bv(this),e===2&&await bv(this),await t()})}onDeferredClick(e){let{target:t}=e,n=this.units.find(({value:e})=>t instanceof HTMLInputElement&&t.value===e);n&&this.chooseUnit(n.value,!1,this.dotUnit??this.fields.unit)}onUnitClick({target:e}){this.showDotUnit(e)}onUnitSpace(e){e.key===` `&&this.showDotUnit(e.target)}showDotUnit(e){this.dotUnit&&e instanceof HTMLInputElement&&e.name===`unit`&&e.value===this.dotUnit&&this.chooseUnit(this.dotUnit)}chooseColor(e){this.color=e,this.shadowRoot?.querySelector(`input[value="${e}"]`)?.focus()}chooseNextUnit(e,t){let n=this.units.findIndex(({value:t})=>t===e),r=this.units[n+t];n>=0&&r&&this.chooseUnit(r.value,!0)}focusField(e){let t=this.getField(e);t?.focus(),t?.select()}getField(e){return this.shadowRoot?.querySelector(`input[name="${e}"]`)}onArrowKey(e){let t=e.composedPath()[0],n=_i[e.key];n&&t instanceof HTMLInputElement&&t.name===`unit`&&(e.preventDefault(),this.chooseNextUnit(t.value,n))}async onOk(){if(this.keys.showsMessage)return;let{fields:e,color:t}=this,n=h0(e);n?(this.keepUnit(e.unit),await this.showTooLongMessage(e.edited?2:1,async()=>{this.fields=function(e){return{...e,edited:!1}}(e),await this.updateComplete,this.focusField(n)})):this.dispatchEvent(new CustomEvent(`close`,{detail:{...m0(e),unit:e.unit,color:t}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}onDefault(){let{width:e,height:t}=screen;this.fields=function(e,t){return{...p0(t,e.unit),edited:e.edited}}(this.fields,{width:e,height:t}),this.updateComplete.then(()=>{let e=this.shadowRoot?.activeElement;e instanceof HTMLInputElement&&e.type===`text`&&e.setSelectionRange(0,0)})}};N([b()],xv.prototype,`fields`,void 0),N([b()],xv.prototype,`color`,void 0),N([b()],xv.prototype,`dotUnit`,void 0),xv=N([v(`paint-dialog-attributes`)],xv);var Sv=class extends _{constructor(...e){super(...e),this.currentMagnifierSize=1,this.selectedMagnifierSize=1,this.keys=new Ti(this,{cancel:()=>this.onCancel(),titleMenu:s0(this),mnemonic:hn(Object.fromEntries(p_.map(e=>[e.toString(),()=>this.chooseSize(e)])))})}static get styles(){return o`
      ${vv}
      ${yv}

      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      paint-window {
        width: 306px;
      }

      div.container {
        display: flex;
        margin: 11px 11px 12px;
      }

      div.container > form {
        flex: 1;
      }

      div.container > form > div.current-level {
        display: flex;
        height: 15px;
        margin-bottom: 7px;
      }

      div.container > form > div.current-level > span.label {
        margin-left: 10px;
        width: 128px;
      }

      /*
       * Measured in Windows 95 Paint: the group is 93 pixels high, 33 pixels
       * below the top of the dialog's area, and the dialog's area 138 pixels
       * high; the first row of option buttons lies 29 pixels below the group's
       * top. The option buttons are 44 by 16 pixels, 100 %, 400 % and 800 % in
       * a row, one every 57 pixels, and 200 % and 600 % 31 pixels below 100 %
       * and 400 %. A wider caption widens its control up to its neighbour or
       * the group's edge (the app's own, for fonts wider than the original's).
       */
      div.container > form > fieldset {
        height: 93px;
        padding-top: 14px;
      }

      div.container > form > fieldset > div.zoom-levels {
        position: relative;
        height: 47px;
      }

      div.zoom-levels > .option-button {
        position: absolute;
        min-width: 44px;
        max-width: 57px;
      }

      .zoom-1,
      .zoom-2 {
        left: 0;
      }

      .zoom-4,
      .zoom-6 {
        left: 57px;
      }

      div.zoom-levels > .zoom-8 {
        left: 114px;
        max-width: 66px;
      }

      .zoom-1,
      .zoom-4,
      .zoom-8 {
        top: 0;
      }

      .zoom-2,
      .zoom-6 {
        top: 31px;
      }

      div.container > div.buttons {
        display: flex;
        flex-direction: column;
        margin: 0 1px 0 11px;
      }

      div.container > div.buttons > paint-button {
        margin-bottom: 5px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}firstUpdated(e){super.firstUpdated(e),this.selectedMagnifierSize=this.currentMagnifierSize,yr(this,e=>gr(this,e,hr)),bn(this,`input[type="radio"]:checked`)}render(){return h`
      <paint-window caption="Custom Zoom" help close @mousedown="${yn}">
        <div class="container">
          <form>
            <div class="current-level">
              <span class="label">Current zoom:</span>
              <span>${this.currentMagnifierSize*100}</span>
            </div>
            <fieldset>
              <legend>Zoom to</legend>
              <div class="zoom-levels">
                ${p_.map(e=>hv({name:`zoom`,value:e.toString(),caption:`${e*100}%`,mnemonic:e.toString(),className:`zoom-${e}`,goesRound:!1,checked:this.selectedMagnifierSize===e,onChange:()=>this.selectedMagnifierSize=e}))}
              </div>
            </fieldset>
          </form>
          <div class="buttons">
            <paint-button @click="${()=>this.onOk()}" tabindex="0"
              >OK</paint-button
            >
            <paint-button @click="${()=>this.onCancel()}" tabindex="0"
              >Cancel
            </paint-button>
          </div>
        </div>
      </paint-window>
    `}chooseSize(e){this.selectedMagnifierSize=e,xn(this,`input[value="${e}"]`)}onOk(){this.dispatchEvent(new CustomEvent(`close`,{detail:{magnifierSize:this.selectedMagnifierSize}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};N([y({type:Number,attribute:!1})],Sv.prototype,`currentMagnifierSize`,void 0),N([b()],Sv.prototype,`selectedMagnifierSize`,void 0),Sv=N([v(`paint-dialog-custom-zoom`)],Sv);var Cv={width:175,height:187},wv={width:10,height:187},Tv={columns:60,rows:30};function Ev(e){return Math.round(e*Cv.width/Tv.columns)}function ey(e){return Math.floor(e*Cv.height/Tv.rows)}function ty(){let e=[];for(let t=0;t<Tv.rows;t++){let n=ey(t),r=ey(t+1)-n;for(let i=0;i<Tv.columns;i++){let a=Ev(i);e.push({x:a,y:n,width:Ev(i+1)-a,height:r,color:{h:4*i,s:240-8*t,l:120}})}}return e}var ny=[0,4,10,16,22,28,35,41,47,53,60,66,72,78,85,91,97,103,109,116,122,128,134,141,147,153,159,166,172,178,183];function ry(){return ny.map((e,t)=>({y:e,height:(ny[t+1]??wv.height)-e,l:240-8*t}))}function iy({h:e,s:t}){return{x:Math.round(e*Cv.width/239),y:Math.round((240-t)*186/240)}}function ay(e,t){return Math.min(Math.max(e,0),t)}function oy({x:e,y:t},n){return e>=0&&t>=0&&e<n.width&&t<n.height}function sy({x:e,y:t}){return{h:Math.round(ay(e,174)*239/174),s:Math.round((186-ay(t,186))*240/186)}}var cy=2;function ly(e){return e.pointerType===`mouse`&&e.button===2&&!(e.buttons&cy)}var uy={takesPoint:!1,opensMenu:!1};function dy(e,t){switch(t.type){case`move`:return ly(t)?{drag:{...e,phase:`menu`},takesPoint:!1,opensMenu:!0}:{drag:e,takesPoint:!0,opensMenu:!1};case`release`:return{takesPoint:!0,opensMenu:!1};case`lost`:return uy;default:return{drag:e,takesPoint:!1,opensMenu:!1}}}function fy(e,t){switch(t.type){case`release`:case`lost`:return{drag:{...e,leftHeld:!1},takesPoint:!1,opensMenu:!1};case`menu-closed`:return t.byEscape?{drag:{...e,phase:e.leftHeld?`held`:`loose`},takesPoint:!0,opensMenu:!1}:uy;default:return{drag:e,takesPoint:!1,opensMenu:!1}}}function py(e,t){return t.type===`press`?uy:{drag:e,takesPoint:t.type===`move`&&t.pointerType===`mouse`,opensMenu:!1}}var my={basic:6,custom:2};function hy(e){return{x:e%8*25,y:22*Math.floor(e/8)}}function gy({colors:e,palette:t,selectedPaletteIndex:n},r,i=n){return r===`menu`?{color:e.primary,well:n,slot:`primary`}:{color:t[i],well:i,slot:r===`left`?`primary`:`secondary`}}function _y(e,{well:t,slot:n},r){e.palette[t]=e.blackAndWhite?function(e){let t=mu(e);if(!t)return e;let n=Math.floor(lu(t)).toString(16).padStart(2,`0`).toUpperCase();return`#${n}${n}${n}`}(r):r,n===`primary`?e.colors.primary=r:Sm(e,r)}function vy({r:e,g:t,b:n}){return`#${[e,t,n].map(e=>e.toString(16).padStart(2,`0`)).join(``).toUpperCase()}`}function yy({altKey:e},t){return e||!t}var by={h:239,s:240,l:240,r:255,g:255,b:255},I=240,xy=255,Sy=160;function Cy(e,t){return Math.trunc(e/t)}function wy({r:e,g:t,b:n}){let r=Math.max(e,t,n),i=Math.min(e,t,n),a=Cy((r+i)*I+xy,510);if(r===i)return{h:Sy,s:0,l:a};let o=r-i,s=a<=I/2?r+i:510-r-i,c=Cy(o*I+Cy(s,2),s),l=e=>Cy((r-e)*(I/6)+Cy(o,2),o),u;return(u=e===r?l(n)-l(t):t===r?I/3+l(e)-l(n):160+l(t)-l(e))<0&&(u+=I),{h:u,s:c,l:a}}function Ty({h:e,s:t,l:n}){if(t===0){let e=Cy(n*xy,I);return{r:e,g:e,b:e}}let r=n<=I/2?Cy(n*(I+t)+I/2,I):n+t-Cy(n*t+I/2,I),i=2*n-r,a=e=>Cy(function(e,t,n){let r=n;r<0?r+=I:r>I&&(r-=I);let i=I/6;return r<i?e+Cy((t-e)*r+i/2,i):r<I/2?t:r<160?e+Cy((t-e)*(160-r)+i/2,i):e}(i,r,e)*xy+I/2,I);return{r:a(e+I/3),g:a(e),b:a(e-I/3)}}var Ey=[`h`,`s`,`l`,`r`,`g`,`b`];function e2(e){return e===`h`||e===`s`||e===`l`}function t2({h:e,s:t,l:n},{r,g:i,b:a}){return{h:`${e}`,s:`${t}`,l:`${n}`,r:`${r}`,g:`${i}`,b:`${a}`}}function n2(e){let t=wy(e);return{rgb:e,hls:t,texts:t2(t,e)}}function r2(e){let t=Ty(e);return{rgb:t,hls:e,texts:t2(e,t)}}var i2={"common-ok":`Uses what is set in this dialog.`,"common-cancel":`Leaves everything as it was before the dialog opened.`,"common-group":`These choices are explained one by one: use the question mark in the title bar on the one you want to know about.`,"attributes-width":`Sets how wide the picture is, in the chosen unit.`,"attributes-height":`Sets how high the picture is, in the chosen unit.`,"attributes-inches":`Shows the width and the height of the picture in inches.`,"attributes-cm":`Shows the width and the height of the picture in centimeters.`,"attributes-pels":`Shows the width and the height of the picture in pixels.`,"attributes-black-and-white":`Makes a picture with only black and white. Colors that are in the picture are turned into black or white.`,"attributes-colors":`Makes a picture that can have colors.`,"attributes-default":`Enters the size of the screen as the width and the height of the picture.`,"stretch-skew-stretch-horizontal":`Makes the picture or the selection wider or narrower: 100 percent keeps its width, 1 to 99 narrow it, 101 to 500 widen it.`,"stretch-skew-stretch-vertical":`Makes the picture or the selection taller or shorter: 100 percent keeps its height, 1 to 99 shorten it, 101 to 500 heighten it.`,"stretch-skew-skew-horizontal":`Slants the picture or the selection sideways by 0 to 89 degrees. With 0 it stays as it is.`,"stretch-skew-skew-vertical":`Slants the picture or the selection up or down by 0 to 89 degrees. With 0 it stays as it is.`,"flip-rotate-flip-horizontal":`Swaps the left and the right side of the picture or the selection.`,"flip-rotate-flip-vertical":`Swaps the top and the bottom of the picture or the selection.`,"flip-rotate-rotate":`Turns the picture or the selection by 90, 180 or 270 degrees, as chosen below.`,"custom-zoom-current":`The zoom the picture is shown at now, in percent.`,"custom-zoom-zoom-to":`The zoom, in percent, the picture is to be shown at.`,"edit-colors-basic":`A choice of ready-made colors. Click one to take it as the new color.`,"edit-colors-custom":`Colors mixed and kept here earlier. Click one to take it as the new color. Add to Custom Colors fills these boxes.`,"edit-colors-define":`Widens the dialog with the controls for mixing a color of your own.`,"edit-colors-matrix":`Sets the hue of the color, from left to right, and its saturation, from the bottom up, where it is clicked or dragged.`,"edit-colors-luminosity":`Sets how light the color is, lighter toward the top and darker toward the bottom, where it is clicked or dragged.`,"edit-colors-sample":`Shows the color as it is set at the moment.`,"edit-colors-hue":`Sets the hue of the color, from 0 to 239: where it lies in the range from red through yellow, green, cyan, blue and magenta back to red.`,"edit-colors-sat":`Sets the saturation of the color, from 0 to 240: with 0 it is a gray, the higher the number, the purer the color.`,"edit-colors-lum":`Sets the luminosity of the color, from 0 to 240: 0 is black, 240 is white.`,"edit-colors-red":`Sets how much red the color has, from 0 to 255.`,"edit-colors-green":`Sets how much green the color has, from 0 to 255.`,"edit-colors-blue":`Sets how much blue the color has, from 0 to 255.`,"edit-colors-add":`Puts the color into a box of the custom colors, so that it can be chosen again later.`};function a2(e=window,t=setTimeout,n=()=>!0){let r={capture:!0},i=()=>{e.removeEventListener(`click`,a,r),e.removeEventListener(`pointerdown`,i,r),e.removeEventListener(`keydown`,i,r)},a=e=>{n(e)&&(e.preventDefault(),e.stopImmediatePropagation(),i())};e.addEventListener(`click`,a,r),e.addEventListener(`pointerdown`,i,r),e.addEventListener(`keydown`,i,r),t(i,500)}function o2(){a2(window,setTimeout,e=>e.isTrusted)}function s2(e,t,n=window){if(e===void 0)return;let r={capture:!0},i=()=>{n.removeEventListener(`pointerup`,a,r),n.removeEventListener(`pointercancel`,a,r),n.removeEventListener(`pointerdown`,i,r)},a=n=>{n.pointerId===e&&(i(),n.type===`pointerup`&&t())};n.addEventListener(`pointerup`,a,r),n.addEventListener(`pointercancel`,a,r),n.addEventListener(`pointerdown`,i,r)}function c2(e,t=window,n=setTimeout,r=e=>e.isTrusted){let i={capture:!0},a=()=>{t.removeEventListener(`pointerup`,s,i),t.removeEventListener(`pointercancel`,s,i),t.removeEventListener(`pointerdown`,o,i)},o=t=>{t.pointerId===e&&a()},s=i=>{i.pointerId===e&&(a(),i.type===`pointerup`&&(i.preventDefault(),i.stopImmediatePropagation(),a2(t,n,r)))};return t.addEventListener(`pointerup`,s,i),t.addEventListener(`pointercancel`,s,i),t.addEventListener(`pointerdown`,o,i),a}var l2=250,u2=296,d2={minWidth:244,sides:30,lineHeight:15,rest:15,textLeft:20},f2=2,p2=10;function m2(e,t,n){let r=[],i=``;return e.forEach(e=>{let a=i?`${i} ${e}`:e;i&&t(a)>n?(r.push(i),i=e):i=a}),r.push(i),r}function h2(e){return e.split(/\s+/).filter(Boolean).join(` `)}function g2(e,t){let n=Math.ceil(Math.max(0,...e));return{width:Math.max(d2.minWidth,n+d2.sides),height:d2.rest+t*e.length}}function _2(e,{width:t,height:n},r){let i=t+6,a=n+6,o=e.x-Math.floor(i/2),s=Math.max(f2,Math.min(o,r.width-f2-i)),c=e.y+p2;return{x:s,y:c+a>r.height?e.y-p2-a:Math.min(c,r.height-f2-a)}}var v2=new Set([`held`,`close-held`,`held-again`,`held-ending`,`closing`,`title-held`,`window-held`]),y2=e=>e===`part`||e===`field`;function b2(e,t){if(t.type===`key`)return function(e,t){let{key:n,shiftKey:r,ctrlKey:i,inField:a}=t;return e===`shown`||e===`window-held`?r4.has(n)?{state:e,swallow:!1}:i4(t)?{state:e,swallow:!0}:n===`Escape`?{state:`idle`,hide:!0,lateClick:!0,swallow:!0}:{state:`idle`,hide:!0,swallow:!0}:e===`question`?function(e){let{key:t,inField:n,onButton:r,inCells:i,altKey:a,ctrlKey:o,metaKey:s}=e,c=!a&&!o&&!s;return t===`F1`?{state:`shown`,show:`focused`,swallow:!0}:t===`Escape`?{state:`idle`,swallow:!0}:n&&E2(e)||i&&c&&n4.has(t)?{state:`question`,swallow:!1}:f4(t,e.shiftKey)&&!n?{state:`question`,menu:`focused`,swallow:!0}:r&&c&&t===` `?{state:`idle`,swallow:!1}:{state:`question`,swallow:!0}}(t):function(e,t){let{key:n,shiftKey:r,ctrlKey:i,inField:a}=t;return e===`held`&&n===`Escape`?{state:`held-ending`,swallow:!0}:e===`title-held`?n===`Escape`?{state:e,swallow:!0}:void 0:e===`held`?a&&E2(t)||n===`F1`&&(r||i)?void 0:{state:e,swallow:!0}:e===`held-again`?{state:e,keep:!0,swallow:!0}:v2.has(e)?{state:e,swallow:!0}:void 0}(e,t)||(n===`F1`&&(r||i)?{state:`shown`,show:`focused`,swallow:!0}:f4(n,r)&&!a?{state:e,menu:`focused`,swallow:!0}:{state:e,swallow:!1})}(e,t);let{type:n,button:r,target:i}=t;return r===`middle`?function(e,t,n){return t!==`press`||n===`outside`?{state:e,swallow:!1}:e===`shown`&&n!==`help-window`?{state:`idle`,hide:!0,keepFocus:!0,swallow:!1}:{state:e,keepFocus:!0,swallow:!1}}(e,n,i):e===`shown`?t.type===`release`?{state:`shown`,swallow:!1}:t.target===`help-window`?{state:`window-held`,swallow:!0}:{...b2(`idle`,t),hide:!0}:v2.has(e)?S2(e,t):r===`right`?C2(e,t):e===`idle`?{state:n===`press`&&w2[i]||`idle`,swallow:!1}:function(e,t){if(e===`release`)return{state:`question`,swallow:!0};let n=T2[t];return n?{state:n,swallow:!0}:y2(t)?{state:`shown`,show:`pressed`,swallow:!0}:{state:`idle`,swallow:!0}}(n,i)}function x2(e){return v2.has(e)}function S2(e,{type:t,button:n,target:r}){let i=e===`held`||e===`close-held`;if(t!==`release`||n!==`left`)return{state:e,swallow:!i};switch(e){case`held`:return{state:r===`help-button`?`question`:`idle`,swallow:!1};case`close-held`:return{state:`idle`,swallow:!1};case`held-again`:return{state:r===`help-button`?`question`:`idle`,replay:!0,swallow:!0};case`closing`:return r===`close-button`?{state:`idle`,close:!0,swallow:!0}:{state:`idle`,swallow:!0};case`window-held`:return{state:`idle`,hide:!0,lateClick:!0,swallow:!0};default:return{state:`idle`,swallow:!0}}}function C2(e,{type:t,target:n}){let r=e===`question`;return t===`release`&&r&&n===`title-bar`?{state:`idle`,titleMenu:!0,swallow:!0}:t===`press`?n===`part`&&!r?{state:e,keepFocus:!0,swallow:!1}:{state:e,swallow:r}:n===`part`||r&&n===`field`?{state:e,menu:!0,swallow:!0}:{state:e,swallow:r}}var w2={"help-button":`held`,"close-button":`close-held`},T2={"help-button":`held-again`,"close-button":`closing`,"title-bar":`title-held`};function E2({key:e,shiftKey:t,ctrlKey:n,altKey:r,metaKey:i,isComposing:a}){if(a||e===`Dead`||e===`Process`)return!0;let o=e.length===1;return r?o&&!!n&&!i:n||i?t4.has(o?e.toLowerCase():e):o||e4.has(e)||t&&(e===`F10`||e===`Insert`)}var e4=new Set([`Backspace`,`Delete`,`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`Home`,`End`]),t4=new Set([`a`,`c`,`v`,`x`,`y`,`z`,`ArrowLeft`,`ArrowRight`,`Home`,`End`,`Insert`]),n4=new Set([` `,`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`Home`,`End`]),r4=new Set([`Control`,`Shift`,`Meta`]);function i4({key:e,shiftKey:t,ctrlKey:n,altKey:r}){return e===`Alt`?!0:r?/^\p{L}$/u.test(e):n?!1:!t&&(e===`Tab`||e===`F1`)||t&&e===`F10`}function a4({key:e,ctrlKey:t,altKey:n,metaKey:r,isComposing:i}){let a=!!t&&!!n&&!r,o=!t&&!n&&!r;return[...e].length===1&&!i&&(o||a)?e:void 0}var o4=class{constructor(e,t=e=>reportError(e)){this.send=e,this.report=t,this.items=[],this.running=!1}add(e){this.items.push(...e),this.running||(this.running=!0,this.next())}async next(){let e=this.items.shift();if(e===void 0)this.running=!1;else{try{await this.send(e)}catch(e){this.items.length=0,this.running=!1,this.report(e);return}return this.next()}}};async function s4(e,t,n){await e.frame();let r=[...e.dialogs()].filter(e=>!t.has(e));if(!(r.length===0||n<=1))return await Promise.all(r.map(t=>e.rendered(t))),s4(e,new Set([...t,...r]),n-1)}var c4=new Set([`o`,`s`,`f`]);function l4(e,{key:t,ctrlKey:n,altKey:r,metaKey:i},a){return e===`keydown`&&a===!1&&!!n&&!r&&!i&&c4.has(t.toLowerCase())}function u4(e,{key:t,shiftKey:n,ctrlKey:r,altKey:i,metaKey:a}){if(r||i||a)return;let{value:o,start:s,end:c,backward:l}=e,u=l?s:c,d=l?c:s,f=(e,t=o)=>({value:t,start:e,end:e,backward:!1});if(n)return t===`Home`?{value:o,start:0,end:d,backward:!0}:void 0;switch(t){case`Backspace`:case`Delete`:{let e=s<c||t===`Delete`?s:s-1,n=s<c||t===`Backspace`?c:c+1,[r,i]=[Math.max(0,e),Math.min(o.length,n)];return f(r,o.slice(0,r)+o.slice(i))}case`ArrowLeft`:return f(Math.max(0,u-1));case`ArrowRight`:return f(Math.min(o.length,u+1));case`Home`:return f(0);case`End`:return f(o.length)}}var d4=`paint-deferred-click`;function f4(e,t){return e===`ContextMenu`||e===`F10`&&t}function p4(e,t,n,r=!1){return e===`F10`&&t?r?`closes`:`waits`:e===`ContextMenu`||e===`Enter`&&!n?`nothing`:`menu`}var L=(e,...t)=>({key:e,selectors:t}),R=(e,t)=>L(e,`label:has(> input[value="${t}"])`),m4=(e,t)=>L(e,`.buttons > paint-button:nth-of-type(${t})`),h4=(e,t,n)=>[`svg.${n}`,`label.${t}`,`input.${t}`,`span.unit.${t}`].map(t=>L(e,t)),g4=(e,t)=>[L(e,`input[name="${t}"]`),L(e,`span.field-label[data-field="${t}"]`)],_4={"paint-dialog-attributes":[L(`attributes-width`,`.dimensions > span:nth-of-type(1)`),L(`attributes-width`,`input[name="width"]`),L(`attributes-height`,`.dimensions > span:nth-of-type(2)`),L(`attributes-height`,`input[name="height"]`),R(`attributes-inches`,`inches`),R(`attributes-cm`,`cm`),R(`attributes-pels`,`pels`),R(`attributes-black-and-white`,`black-and-white`),R(`attributes-colors`,`colors`),L(`common-group`,`form > fieldset:nth-of-type(1)`),L(`common-group`,`form > fieldset:nth-of-type(2)`),m4(`common-ok`,1),m4(`common-cancel`,2),m4(`attributes-default`,3)],"paint-dialog-stretch-skew":[...h4(`stretch-skew-stretch-horizontal`,`stretchHorizontal`,`stretch-horizontal`),...h4(`stretch-skew-stretch-vertical`,`stretchVertical`,`stretch-vertical`),...h4(`stretch-skew-skew-horizontal`,`skewHorizontal`,`skew-horizontal`),...h4(`stretch-skew-skew-vertical`,`skewVertical`,`skew-vertical`),L(`common-group`,`.group.stretch`,`.caption.stretch`),L(`common-group`,`.group.skew`,`.caption.skew`),L(`common-ok`,`paint-button.ok`),L(`common-cancel`,`paint-button.cancel`)],"paint-dialog-flip-and-rotate":[R(`flip-rotate-flip-horizontal`,`flip-horizontal`),R(`flip-rotate-flip-vertical`,`flip-vertical`),R(`flip-rotate-rotate`,`rotate`),R(`flip-rotate-rotate`,`90`),R(`flip-rotate-rotate`,`180`),R(`flip-rotate-rotate`,`270`),L(`common-group`,`fieldset`),m4(`common-ok`,1),m4(`common-cancel`,2)],"paint-dialog-custom-zoom":[L(`custom-zoom-current`,`.current-level > span.label`),L(`custom-zoom-current`,`.current-level > span:not(.label)`),...[`1`,`2`,`4`,`6`,`8`].map(e=>R(`custom-zoom-zoom-to`,e)),L(`custom-zoom-zoom-to`,`fieldset`),m4(`common-ok`,1),m4(`common-cancel`,2)],"paint-dialog-edit-colors":[L(`edit-colors-basic`,`.cells.basic`),L(`edit-colors-basic`,`.label.basic`),L(`edit-colors-custom`,`.cells.custom`),L(`edit-colors-custom`,`.label.custom`),L(`edit-colors-define`,`paint-button.define`),L(`common-ok`,`paint-button.ok`),L(`common-cancel`,`paint-button.cancel`),L(`edit-colors-matrix`,`.matrix-frame`),L(`edit-colors-luminosity`,`.bar-frame`),L(`edit-colors-sample`,`.sample`),L(`edit-colors-sample`,`.sample-label > .color`),L(`edit-colors-sample`,`.sample-label > .solid`),...g4(`edit-colors-hue`,`h`),...g4(`edit-colors-sat`,`s`),...g4(`edit-colors-lum`,`l`),...g4(`edit-colors-red`,`r`),...g4(`edit-colors-green`,`g`),...g4(`edit-colors-blue`,`b`),L(`edit-colors-add`,`paint-button.add`)]},v4,y4=class extends _{static{v4=this}constructor(...e){super(...e),this.text=``,this.fontsListener=()=>this.requestUpdate()}connectedCallback(){super.connectedCallback(),document.fonts.addEventListener(`loadingdone`,this.fontsListener)}disconnectedCallback(){super.disconnectedCallback(),document.fonts.removeEventListener(`loadingdone`,this.fontsListener)}static get styles(){return o`
      :host {
        display: contents;
      }

      div {
        position: fixed;
        box-sizing: border-box;
        pointer-events: none;
      }

      div.shadow {
        background-image: conic-gradient(
          transparent 0 25%,
          black 0 50%,
          transparent 0 75%,
          black 0
        );
        background-size: 2px 2px;
        background-attachment: fixed;
      }

      div.window {
        border: 1px solid black;
        box-shadow: inset 0 0 0 1px rgb(192 192 192);
        background-color: rgb(255 255 238);
        color: black;
        white-space: nowrap;
        /* Inside the black line: the text's first line lies 7 pixels lower. */
        padding: 7px 0 0 ${d2.textLeft-1}px;
      }

      div.window > div {
        position: static;
      }
    `}render(){let e=this.partBox;if(!e||!this.text)return h``;let{measure:t,lineHeight:n}=this.getMeasure(),r=function(e,t){let n=h2(e),r=t(n);return r<=l2?[n]:m2(n.split(` `),t,r<=u2?l2:u2)}(this.text,t),i=g2(r.map(t),n),{x:a,y:o}=_2(e,i,{width:innerWidth,height:innerHeight}),s=(e,t)=>({left:`${e}px`,top:`${t}px`,width:`${i.width}px`,height:`${i.height}px`});return h`<div
        class="shadow"
        style="${E(s(a+6,o+6))}"
      ></div>
      <div
        class="window"
        role="tooltip"
        style="${E({...s(a,o),"line-height":`${n}px`})}"
      >
        ${r.map(e=>h`<div>${e}</div>`)}
      </div>`}getMeasure(){v4.canvas??=document.createElement(`canvas`).getContext(`2d`);let e=v4.canvas,{fontStyle:t,fontWeight:n,fontSize:r,fontFamily:i}=getComputedStyle(this),a=function(e){return Math.max(d2.lineHeight,Math.ceil(e)+3)}(Number.parseFloat(r));return e?(e.font=`${t} ${n} ${r} ${i}`,{measure:t=>e.measureText(t).width,lineHeight:a}):{measure:e=>e.length*Number.parseFloat(r)*.5,lineHeight:a}}};N([y()],y4.prototype,`text`,void 0),N([y({attribute:!1})],y4.prototype,`partBox`,void 0),y4=v4=N([v(`paint-help-window`)],y4);var b4,x4=({left:e,top:t,width:n,height:r})=>({x:e,y:t,width:n,height:r}),S4=({x:e,y:t},n)=>e>=n.left&&e<n.right&&t>=n.top&&t<n.bottom,C4=b4=class extends _{static get styles(){return o`
      /*
       * The layer covers the application on a page that embeds it, and
       * nothing of the page around it; elsewhere, as on the application's
       * own page, the browser's view, see willUpdate().
       */
      :host {
        position: absolute;
        inset: 0;
        z-index: calc(var(--z-index-dialog) + 1);
        pointer-events: none;
      }

      div.catcher {
        position: absolute;
        inset: 0;
        pointer-events: auto;
        cursor: default;
        touch-action: none;
      }

      div.catcher.over-window {
        cursor: none;
      }

      svg.pointer {
        position: fixed;
        shape-rendering: crispEdges;
      }

      paint-context-menu {
        pointer-events: auto;
      }
    `}constructor(){super(),this.helpState=`idle`,this.menuByPointer=!1,this.wasInactive=!1,this.focusBeforeMenu=null,this.keptKeys=[],this.menuEntries=[{caption:`What's This?`,mnemonic:`W`,helpText:``,instance:{execute:()=>{this.menuPart&&this.show(this.menuPart)}}}],this.addEventListener(`set-help-text`,e=>e.stopPropagation())}connectedCallback(){super.connectedCallback(),this.stopFollowingActivity=ci(()=>{C(this)||this.helpState!==`question`&&this.helpState!==`shown`||(this.deferredClick=void 0,this.handle({type:`key`,key:`Escape`,shiftKey:!1}))}),this.stopHearingPresses=g1(this,`pointerdown`,(e,t)=>{t||l3(e)})}disconnectedCallback(){super.disconnectedCallback(),this.stopFollowingActivity?.(),this.stopHearingPresses?.(),this.stopHearingPresses=void 0}willUpdate(e){super.willUpdate(e),this.style.position=function(e){return!!aa(S(e))}(this)?``:`fixed`}render(){let e=this.helpState===`question`,t=this.catchesMouse||this.tapPointer!==void 0,n=this.menuPosition?void 0:this.pointer;return h`${t?h`<div
              class="${n?`catcher over-window`:`catcher`}"
              @pointerdown="${this.onCatcherDown}"
              @pointerup="${this.onCatcherUp}"
              @pointermove="${this.onCatcherMove}"
              @contextmenu="${e=>e.preventDefault()}"
            ></div>`:``}
      ${e&&n?this.renderPointer(n):``}
      <paint-help-window
        .text="${this.shown?i2[this.shown.key]:``}"
        .partBox="${this.shown?.box}"
      ></paint-help-window>
      <paint-context-menu
        label="What's This?"
        .entries="${this.menuEntries}"
        .position="${this.menuPosition}"
        @close-context-menu="${()=>this.onMenuClosed()}"
      ></paint-context-menu>`}renderPointer({x:e,y:t}){return h`<svg
      class="pointer"
      style="${E({left:`${Math.floor(e)}px`,top:`${Math.floor(t)}px`})}"
      viewBox="0 0 22 19"
      width="22"
      height="19"
      aria-hidden="true"
    >
      <path
        fill="#000"
        d="M0,0h1v1H0zM0,1h2v1H0zM0,2h1v11H0zM2,2h1v1H2zM12,2h7v1H12zM3,3h1v1H3zM11,3h3v1H11zM16,3h4v1H16zM4,4h1v1H4zM10,4h3v4H10zM17,4h4v3H17zM5,5h1v1H5zM6,6h1v1H6zM7,7h1v1H7zM17,7h3v1H17zM8,8h1v1H8zM16,8h3v1H16zM9,9h1v1H9zM15,9h3v1H15zM6,10h5v1H6zM14,10h3v3H14zM3,11h1v1H3zM6,11h1v1H6zM2,12h1v1H2zM4,12h1v2H4zM7,12h1v2H7zM0,13h2v1H0zM0,14h1v1H0zM5,14h1v2H5zM8,14h1v2H8zM14,14h3v1H14zM13,15h5v1H13zM6,16h1v2H6zM9,16h1v2H9zM14,16h3v1H14zM7,18h2v1H7z"
      />
      <path
        fill="#fff"
        d="M12,1h7v1H12zM1,2h1v1H1zM11,2h1v1H11zM19,2h1v1H19zM1,3h2v1H1zM10,3h1v1H10zM14,3h2v1H14zM20,3h1v1H20zM1,4h3v1H1zM9,4h1v4H9zM13,4h1v4H13zM16,4h1v4H16zM21,4h1v3H21zM1,5h4v1H1zM1,6h5v1H1zM1,7h6v1H1zM20,7h1v1H20zM1,8h7v1H1zM9,8h5v1H9zM15,8h1v1H15zM19,8h1v1H19zM1,9h8v1H1zM14,9h1v1H14zM18,9h1v1H18zM1,10h5v1H1zM13,10h1v3H13zM17,10h1v3H17zM1,11h2v1H1zM4,11h2v1H4zM1,12h1v1H1zM5,12h2v2H5zM14,13h3v1H14zM6,14h2v2H6zM13,14h1v1H13zM17,14h1v1H17zM12,15h1v1H12zM18,15h1v1H18zM7,16h2v2H7zM13,16h1v1H13zM17,16h1v1H17zM14,17h3v1H14z"
      />
    </svg>`}getDialogRoot(){let e=this.window?.getRootNode();return e instanceof ShadowRoot?e:void 0}isInFront(){let e=this.getDialogRoot()?.host,t=[...e?.parentNode?.children??[]].filter(e=>!(e instanceof b4));return!!e&&t[t.length-1]===e}getHit({x:e,y:t}){let n=this.getDialogRoot(),r=(n?.host.getRootNode())?.elementsFromPoint(e,t).find(e=>!(e instanceof b4));if(n&&r===n.host)return function(e,t,n){return e.find(e=>{let{x:r,y:i,width:a,height:o}=n(e);return t.x>=r&&t.x<r+a&&t.y>=i&&t.y<i+o})}([...n.querySelectorAll(`input:disabled`)],{x:e,y:t},e=>x4(e.getBoundingClientRect()))??n.elementsFromPoint(e,t).find(e=>n.contains(e))}getPartOf(e){let t=this.getDialogRoot();if(!t||!e)return;let n=function(e,t,n){return e===void 0?void 0:t.find(({elements:t})=>t.some(t=>n(t,e)))}(e,(_4[t.host.localName]??[]).map(({key:e,selectors:n})=>({key:e,elements:n.map(e=>t.querySelector(e)).filter(e=>!!e)})),(e,t)=>e.contains(t)),r=n&&function(e){if(!e.length)return;let t=Math.min(...e.map(({x:e})=>e)),n=Math.min(...e.map(({y:e})=>e)),r=Math.max(...e.map(({x:e,width:t})=>e+t)),i=Math.max(...e.map(({y:e,height:t})=>e+t));return{x:t,y:n,width:r-t,height:i-n}}(n.elements.map(e=>x4(e.getBoundingClientRect())));return n&&r?{key:n.key,box:r}:void 0}getTarget(e){let t=this.getHit(e),n=this.window?.shadowRoot;if(!t)return`outside`;if(n?.host===t){let t=n.elementsFromPoint(e.x,e.y).find(e=>n.contains(e));return t?.closest(`paint-window-title-bar-button[help]`)?`help-button`:t?.closest(`paint-window-title-bar-button[close]`)?`close-button`:t?.closest(`div.title-bar`)?`title-bar`:`face`}return this.getPartOf(t)?t instanceof HTMLInputElement&&t.type===`text`&&!t.disabled?`field`:`part`:`face`}handle(e,t){let n=b2(this.helpState,e),{state:r}=n;if(n.hide&&this.hide(),n.lateClick&&this.sendDeferredClick(),n.close&&this.window?.onClose(),n.titleMenu&&t&&this.window?.openTitleMenuAt(t),n.show){let e=this.getPartOf(n.show===`focused`?this.getFocused():t&&this.getHit(t));e?this.show(e):r=`idle`}return n.menu&&this.openMenu(n.menu,t),this.setHelpState(r,n.menu===`focused`?void 0:t),this.followKeptKeys(e,n),n}followKeptKeys(e,t){t.keep&&e.type===`key`&&this.keptKeys.push({type:`keydown`,input:e});let n=this.keptKeys;if(this.helpState!==`held-again`&&(this.keptKeys=[]),t.replay){let e=S(this),t=this.helpState===`question`?this.getDialogRoot():void 0;n3.add(n.map(n=>({app:e,key:n,within:t})))}}keepKeyUp(e){return this.helpState===`held-again`&&(this.keptKeys.push({type:`keyup`,input:e}),!0)}openMenu(e,t){let n=this.getPartOf(e===`focused`?this.getFocused():t&&this.getHit(t)),r=t??(n&&i3(n.box));this.setMenu(r?n:void 0,r,e===!0,void 0)}openMenuOf(e,t,n){return this.helpState===`idle`&&(this.setMenu(this.getPartOf(e),t,!0,n),this.isMenuOpen)}setMenu(e,t,n,r){this.menuPart=e,this.menuPosition=e&&t?{...t}:void 0,this.menuByPointer=n,this.focusBeforeMenu=this.getFocused(),this.onMenuClose=r}getFocused(){return br(S(this)?.getRootNode()??document)}isOnHelpWindow(e){let t=this.renderRoot.querySelector(`paint-help-window`)?.shadowRoot?.querySelector(`div.window`)?.getBoundingClientRect();return!!this.shown&&!!t&&S4(e,t)}isDialogWaiting(){return xi(this.getDialogRoot()?.host)}get catchesMouse(){return w4.has(this.helpState)}cancelPress(){x2(this.helpState)&&this.handle({type:`release`,button:`left`,target:`outside`})}setHelpState(e,t){this.helpState=e,this.pushHelpButton(T4.has(e)),this.window?.shadowRoot?.querySelector(`paint-window-title-bar-button[close]`)?.toggleAttribute(`pressed`,e===`closing`),this.movePointer(t)}pushHelpButton(e){this.window?.shadowRoot?.querySelector(`paint-window-title-bar-button[help]`)?.toggleAttribute(`pressed`,e)}movePointer(e){let t=this.window?.getBoundingClientRect();this.pointer=this.helpState===`question`&&e&&t&&S4(e,t)?e:void 0}show(e){this.window&&!this.shown&&(this.wasInactive=this.window.inactive,this.window.inactive=!0),this.shown=e,this.helpState=`shown`}hide(){this.shown&&this.window&&(this.window.inactive=this.wasInactive),this.shown=void 0,this.endedClick=this.deferredClick,this.deferredClick=void 0}deferClick(e){this.deferredClick=e instanceof HTMLInputElement&&e.type===`radio`?e:void 0}sendDeferredClick(){this.endedClick?.dispatchEvent(new CustomEvent(d4,{bubbles:!0})),this.endedClick=void 0}get isMenuOpen(){return!!this.menuPosition}get state(){return this.helpState}hasFocus(){let e=this.getFocused(),t=this.window?.getRootNode();return!!e&&t instanceof ShadowRoot&&t.contains(e)}onCatcherDown(e){e.preventDefault(),e.pointerType!==`mouse`&&(this.tapPointer=e.pointerId),(e.button===0||e.button===2)&&this.handle({type:`press`,button:e.button===0?`left`:`right`,target:this.getTarget(r3(e))},r3(e))}onCatcherUp(e){(e.button===0||e.button===2)&&this.handle({type:`release`,button:e.button===0?`left`:`right`,target:this.getTarget(r3(e))},r3(e))}endTap(e){this.tapPointer!==void 0&&e.pointerId===this.tapPointer&&(this.tapPointer=void 0,e.type===`pointerup`&&o2())}endStalePress(){this.tapPointer=void 0,this.cancelPress()}onCatcherMove(e){let t=r3(e);this.movePointer(t),this.helpState===`held-again`&&this.pushHelpButton(this.getTarget(t)===`help-button`)}handleMenuKey(e){let t=this.renderRoot.querySelector(`paint-context-menu`)?.shadowRoot?.querySelector(`paint-menu`),n=p4(e.key,e.shiftKey,(t?.highlighted??-1)>=0,this.menuByPointer);return(n===`closes`||n===`waits`)&&this.onMenuClosed(),n===`waits`?function(e){e&&Si.get(e)?.waitAsAfterAlt()}(this.getDialogRoot()?.host):n===`menu`&&t?.handleKey(e)&&this.onMenuClosed(e.key===`Escape`),{state:this.helpState,swallow:!0}}onMenuClosed(e=!1){if(!this.menuPosition)return;this.menuPosition=void 0,this.menuPart=void 0,this.setHelpState(this.shown?`shown`:`idle`);let t=this.focusBeforeMenu;this.focusBeforeMenu=null,t instanceof HTMLElement&&t.isConnected&&!function(e,t){let n=S(e);return!!t&&!(n&&Cn(n))&&t.localName!==`body`&&t.localName!==`html`&&S(t)!==n}(this,br())&&t.focus({preventScroll:!0}),this.onMenuClose?.(e)}};N([b()],C4.prototype,`helpState`,void 0),N([b()],C4.prototype,`pointer`,void 0),N([b()],C4.prototype,`shown`,void 0),N([b()],C4.prototype,`menuPosition`,void 0),N([b()],C4.prototype,`tapPointer`,void 0),C4=b4=N([v(`paint-window-help`)],C4);var w4=new Set([`question`,`held-again`,`held-ending`,`closing`,`title-held`]),T4=new Set([`question`,`held-again`,`held-ending`]);function E4({app:e,key:{type:t,input:n},within:r}){if(!e?.isConnected)return;let i=br(e.getRootNode())??document.activeElement??document.body;if(r&&!r.host.isConnected||l4(t,n,navigator.userActivation?.isActive))return;let a=function(e,t){let{key:n,code:r,shiftKey:i,ctrlKey:a,altKey:o,metaKey:s,isComposing:c}=t;return new KeyboardEvent(e,{key:n,code:r,shiftKey:i,ctrlKey:a,altKey:o,metaKey:s,isComposing:c,bubbles:!0,composed:!0,cancelable:!0})}(t,n);i.dispatchEvent(a),t===`keydown`&&!a.defaultPrevented&&i instanceof HTMLInputElement&&!i.disabled&&(i.type===`radio`&&n.key===` `?i.click():i.type===`text`&&function(e,t){let n=a4(t),r=e.selectionStart??e.value.length,i=e.selectionEnd??e.value.length;if(n)e.setRangeText(n,r,i,`end`);else{let n=u4({value:e.value,start:r,end:i,backward:e.selectionDirection===`backward`},t);if(!n)return;let a=n.value!==e.value;if(e.value=n.value,e.setSelectionRange(n.start,n.end,n.backward?`backward`:`forward`),!a)return}e.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0,inputType:n?`insertText`:`deleteContent`,data:n??null}))}(i,n))}var e3=250;function t3(){return new Promise(e=>{let t=setTimeout(e,e3);requestAnimationFrame(()=>{clearTimeout(t),e()})})}var n3=new o4(e=>function(e,t){let n=e.dialogs();return t(),s4(e,n,2)}(function(e){return{dialogs:()=>new Set([...e?.shadowRoot?.children??[]].filter(e=>e.localName.startsWith(`paint-dialog-`))),frame:t3,rendered:e=>e.updateComplete}}(e.app),()=>E4(e))),r3=({clientX:e,clientY:t})=>({x:e,y:t}),i3=({x:e,y:t,width:n,height:r})=>({x:e+n/2,y:t+r/2}),a3,o3,s3,c3=e=>e instanceof Element&&(e.tagName===`PAINT-BUTTON`||e instanceof HTMLInputElement&&(e.type===`radio`||e.type===`checkbox`));function l3(e){e.button===0&&(s3=e.composedPath().find(e=>c3(e)),o3=s3?e.pointerId:void 0)}var u3=e=>{let t=e.getFocused();return t instanceof HTMLInputElement&&t.type===`text`&&!t.disabled},d3=e=>{let t=e.getFocused();return t?.localName===`paint-button`||t instanceof HTMLInputElement&&t.type===`radio`},f3=({button:e})=>({0:`left`,1:`middle`,2:`right`})[e],p3=[],m3=(e=si())=>{let t=[...p3].reverse().find(t=>!!e&&S(t)===e);return t?.isInFront()?t:void 0},h3=e=>m3(e.composedPath().find(e=>e.localName===`paint-app`)??si()),g3=e=>[...new Set([h3(e),m3()])].filter(e=>!!e);(function(e){a0=e})(function(e){let t=p3.find(t=>t.window===e);return!!t&&(t.state!==`idle`||t.isMenuOpen||o3!==void 0)});var _3=(e,t)=>({type:`key`,key:e.key,code:e.code,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,altKey:e.altKey,metaKey:e.metaKey,isComposing:e.isComposing,inField:u3(t),onButton:d3(t),inCells:(e=>e.getFocused()?.getAttribute(`role`)===`listbox`)(t)});addEventListener(`keyup`,e=>{let t=m3();t?.keepKeyUp(_3(e,t))&&(e.preventDefault(),e.stopImmediatePropagation())},!0),addEventListener(`keydown`,e=>{let t=m3();if(!t||t.state===`idle`&&!t.isMenuOpen&&(!t.hasFocus()||t.isDialogWaiting()))return;let n=t.isMenuOpen?t.handleMenuKey(e):t.handle(_3(e,t),a3);n.swallow&&(e.preventDefault(),e.stopImmediatePropagation()),n.show&&o3!==void 0&&(b3(o3),t.deferClick(s3))},!0);var v3=(e,t)=>{a3=r3(e),t===`press`&&y3?.pointerId===e.pointerId&&(y3.stop(),y3=void 0),t===`press`?(p3.forEach(e=>e.endStalePress()),l3(e)):(e.pointerId===o3&&(o3=void 0),p3.forEach(t=>t.endTap(e)));for(let n of g3(e))S3(n,e,t)},y3;function b3(e){y3?.stop(),y3={pointerId:e,stop:c2(e)}}function x3(e,t){let n=t.getRootNode().host,r=e.composedPath();if(r.includes(n))return!0;for(let t=n.getRootNode();t instanceof ShadowRoot;t=t.host.getRootNode())if(r.includes(t.host))return S4(r3(e),n.getBoundingClientRect());return!1}var S3=(e,t,n)=>{let r=f3(t);if(e.catchesMouse){n===`release`&&function(e,t){x2(e.state)&&!t.composedPath().includes(e)&&e.onCatcherUp(t)}(e,t);return}if(!r||e.isDialogWaiting()&&wi(t))return;let i=r3(t);if(e.isMenuOpen){let a={type:n,button:r,target:e.getTarget(i)};!t.composedPath().includes(e)&&x3(t,e)&&function(e){return!!b2(`idle`,e).keepFocus}(a)&&t.preventDefault();return}let a=n===`press`&&r!==`right`&&e.isOnHelpWindow(i),o=e.handle({type:n,button:r,target:a?`help-window`:e.getTarget(i)},i);x3(t,e)&&((o.keepFocus||o.state===`held`)&&t.preventDefault(),n===`press`&&o.swallow&&(t.preventDefault(),t.stopImmediatePropagation(),b3(t.pointerId)))};addEventListener(`pointerdown`,e=>v3(e,`press`),!0),addEventListener(`pointerup`,e=>v3(e,`release`),!0),addEventListener(`pointercancel`,e=>{e.pointerId===o3&&(o3=void 0),p3.forEach(t=>t.endTap(e)),g3(e).forEach(e=>e.cancelPress())},!0),addEventListener(`pointermove`,e=>{a3=r3(e),e.pointerId===o3&&!(e.buttons&1)&&(o3=void 0)},{capture:!0,passive:!0}),addEventListener(`contextmenu`,e=>{let t=h3(e);(t?.isMenuOpen||t?.state!==`question`&&t?.getTarget(r3(e))===`part`)&&e.preventDefault()},!0);var C3={x:3,y:0},w3=453,T3={h:{caption:`Hue:`,mnemonic:`e`,label:`Hue`,x:324,y:202},s:{caption:`Sat:`,mnemonic:`S`,label:`Sat`,x:324,y:224},l:{caption:`Lum:`,mnemonic:`L`,label:`Lum`,x:324,y:247},r:{caption:`Red:`,mnemonic:`R`,label:`Red`,x:404,y:202},g:{caption:`Green:`,mnemonic:`G`,label:`Green`,x:404,y:224},b:{caption:`Blue:`,mnemonic:`u`,label:`Blue`,x:404,y:247}},E3=`M9,0h3v5H9zM9,15h3v5H9zM0,9h5v3H0zM15,9h5v3H15z`,e6=`M5,0V9H4V8H3V7H2V6H1V5H0V4H1V3H2V2H3V1H4V0z`;function t6(e){e.preventDefault()}var n6={capture:!0,passive:!0},r6=({clientX:e,clientY:t})=>({x:e,y:t});function i6({r:e,g:t,b:n}){return`rgb(${e}, ${t}, ${n})`}var z=class extends _{constructor(...e){super(...e),this.color=`#000000`,this.customColors=eu,this.addTarget=0,this.fields=n2({r:0,g:0,b:0}),this.expanded=!1,this.chosen={group:`basic`,index:0},this.focusCells={basic:0,custom:0},this.cross={x:0,y:0},this.keys=new Ti(this,{cancel:()=>this.onCancel(),titleMenu:s0(this),mnemonic:e=>yy(e,function(e){return a6(e)!==void 0}(e.composedPath()[0]))?hn(this.getMnemonics())(e):void 0,onOtherKey:e=>this.onCellKey(e),buttonArrows:!1}),this.previousFocus=null,this.onPageMove=e=>{if(e.pointerType!==`mouse`||e.pointerId!==this.dragPointer)return;this.lastPointer=r6(e);let{button:t,buttons:n,pointerType:r}=e;this.followDrag({type:`move`,button:t,buttons:n,pointerType:r},this.lastPointer)},this.onPagePress=e=>{e.button===0&&this.followDrag({type:`press`})},this.onColorsEnd=e=>{e.pointerId===this.dragPointer&&this.followDrag({type:`lost`})}}static get styles(){return[tv,this.dialogStyles]}static get dialogStyles(){return o`
      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      /*
       * Measured in Windows 95 Paint: the dialog is 225 by 324 pixels, its
       * area below the title bar 219 by 299. The places below are in pixels
       * of that area, whose upper left corner lay at (10, 64) of the screen.
       */
      .content {
        position: relative;
        width: 219px;
        height: 299px;
      }

      /*
       * Measured in Windows 95 Paint: expanded, the dialog is 453 pixels
       * wide; only its right edge moves.
       */
      .content.expanded {
        width: 447px;
      }

      .content > * {
        position: absolute;
      }

      /*
       * Measured in Windows 95 Paint: the ink of "Basic colors:" from (16,
       * 73) of the screen, of "Custom colors:" from (16, 238). The text
       * takes the font of the page; with the font of the application's own
       * site, its ink begins one row below the top of its box.
       */
      .label {
        left: 6px;
        white-space: nowrap;
      }

      .label.basic {
        top: 8px;
      }

      .label.custom {
        top: 173px;
      }

      /*
       * Measured in Windows 95 Paint: the frame of basic cell 0 from (19,
       * 90) of the screen, of custom cell 0 from (19, 256).
       */
      .cells {
        left: 9px;
        width: 195px;
        outline: none;
      }

      .cells.basic {
        top: 26px;
        height: 127px;
      }

      .cells.custom {
        top: 192px;
        height: 39px;
      }

      /*
       * Measured in Windows 95 Paint at True Color: each cell has the sunken
       * frame of the edit controls, 20 by 17 pixels, and is solid in its
       * color inside, 16 by 13 pixels. In the browser's forced colors mode
       * they keep their colors (the application's own: they would lose
       * what they show).
       */
      .cell {
        position: absolute;
        box-sizing: border-box;
        width: 20px;
        height: 17px;
        border: 2px solid transparent;
        background: ${ev};
        background-repeat: no-repeat;
        background-origin: border-box;
        background-clip: border-box;
        forced-color-adjust: none;
      }

      /*
       * Measured in Windows 95 Paint: the chosen cell has a black frame one
       * pixel outside of its sunken frame, 22 by 19 pixels. Only one cell of
       * both groups is chosen.
       */
      .cell.chosen {
        outline: 1px solid var(--button-darker);
      }

      /*
       * Measured in Windows 95 Paint at True Color: while a group of cells
       * has the focus, a dotted frame lies 3 pixels outside of the sunken
       * frame of its focused cell, 26 by 23 pixels, every other pixel 3F3F3F
       * (the face color inverted) on the face. The dots are white and invert
       * what lies under them, so they show on the face of the dark scheme
       * as well.
       */
      .focus-frame {
        position: absolute;
        display: none;
        width: 26px;
        height: 23px;
        mix-blend-mode: difference;
      }

      .cells:focus .focus-frame {
        display: block;
      }

      /*
       * Measured in Windows 95 Paint: Define Custom Colors from (16, 308) of
       * the screen, 210 by 23 pixels; OK from (16, 334) and Cancel from (88,
       * 334), 66 by 23 pixels.
       */
      paint-button {
        height: 23px;
      }

      paint-button.define {
        left: 6px;
        top: 244px;
        width: 210px;
      }

      /*
       * Measured in Windows 95 Paint: Add to Custom Colors from (238, 334)
       * of the screen, 213 by 23 pixels.
       */
      paint-button.add {
        left: 228px;
        top: 270px;
        width: 213px;
      }

      paint-button.ok,
      paint-button.cancel {
        top: 270px;
        width: 66px;
      }

      paint-button.ok {
        left: 6px;
      }

      paint-button.cancel {
        left: 78px;
      }

      /*
       * Measured in Windows 95 Paint at True Color: expanded, the caption of
       * Define Custom Colors is grey with a white copy one pixel right and
       * down.
       */
      paint-button.define[aria-disabled] {
        color: var(--disabled-text);
        text-shadow: 1px 1px var(--disabled-text-backdrop);
        pointer-events: none;
      }

      span.mnemonic {
        text-decoration: underline;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the matrix, the bar and
       * the sample have a sunken frame of one pixel, dark grey above and
       * left, white below and right with the corners; the matrix's from
       * (238, 71) of the screen, 177 by 189 pixels, the bar's from (430,
       * 71), 12 by 189, the sample's from (238, 266), 60 by 42.
       */
      .sunken {
        box-sizing: border-box;
        border: 1px solid transparent;
        background: ${E0};
        background-repeat: no-repeat;
        background-origin: border-box;
        background-clip: border-box;
      }

      .matrix-frame {
        left: 228px;
        top: 7px;
        width: 177px;
        height: 189px;
      }

      .bar-frame {
        left: 420px;
        top: 7px;
        width: 12px;
        height: 189px;
      }

      /*
       * The colors keep their colors in the browser's forced colors mode
       * (the application's own: they would lose what they show). A drag by
       * touch chooses colors instead of scrolling the page.
       */
      .colors {
        position: relative;
        overflow: hidden;
        forced-color-adjust: none;
        touch-action: none;
      }

      .colors canvas {
        display: block;
        image-rendering: pixelated;
      }

      .colors svg {
        position: absolute;
        width: 20px;
        height: 20px;
        fill: black;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the arrow's tip lies 2
       * pixels right of the bar's colors, at x 443 of the screen.
       */
      svg.arrow {
        left: 433px;
        width: 5px;
        height: 9px;
        fill: var(--button-text);
      }

      /*
       * Measured in Windows 95 Paint at True Color: both halves of the
       * sample ("Color" and "Solid") show the same solid color, exactly the
       * one of the fields, with no line between them.
       */
      .sample {
        left: 228px;
        top: 202px;
        width: 60px;
        height: 42px;
        forced-color-adjust: none;
      }

      .sample > div {
        width: 100%;
        height: 100%;
      }

      /*
       * Measured in Windows 95 Paint: the ink of "Color|Solid" from (245,
       * 311) of the screen, the o of Solid underlined.
       */
      .label.sample-label {
        left: 235px;
        top: 246px;
      }

      .field-label {
        width: 60px;
        text-align: right;
        white-space: nowrap;
      }

      .edit-control.field {
        width: 27px;
      }

      .field-place > .edit-control {
        display: block;
      }
    `}connectedCallback(){super.connectedCallback(),this.previousFocus=br()}disconnectedCallback(){super.disconnectedCallback(),this.endDrag();let e=this.previousFocus;this.previousFocus=null,e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>{gr(this,this.window,C3,w3),this.getGroup(`basic`)?.focus()})}willUpdate(e){if(super.willUpdate(e),e.has(`color`)){let{chosen:e,focus:t}=function(e,t,n){let r=t.findIndex(t=>hu(t,e));if(r!==-1)return{chosen:{group:`basic`,index:r},focus:{basic:r,custom:0}};let i=n.findIndex(t=>hu(t,e));return i===-1?{chosen:{group:`basic`,index:0},focus:{basic:0,custom:0}}:{chosen:{group:`custom`,index:i},focus:{basic:0,custom:i}}}(this.color,El,this.customColors);this.fields=n2(nu(this.color)),this.cross=iy(this.fields.hls),this.chosen=e,this.focusCells=t}}updated(e){super.updated(e),e.has(`expanded`)&&this.drawMatrix(),(e.has(`expanded`)||e.has(`fields`))&&this.drawBar()}drawMatrix(){let e=this.matrix?.getContext(`2d`);if(e)for(let{x:t,y:n,width:r,height:i,color:a}of ty())e.fillStyle=i6(Ty(a)),e.fillRect(t,n,r,i)}drawBar(){let e=this.bar?.getContext(`2d`);if(!e)return;let{h:t,s:n}=this.fields.hls;for(let{y:r,height:i,l:a}of ry())e.fillStyle=i6(Ty({h:t,s:n,l:a})),e.fillRect(0,r,wv.width,i)}render(){return h`<paint-window
      caption="Edit Colors"
      help
      close
      @mousedown="${yn}"
    >
      <div
        class="content ${this.expanded?`expanded`:``}"
        @focusout="${this.onFocusOut}"
      >
        ${this.expanded?this.renderExpanded():``}
        <span class="label basic" id="basic-label"
          >${P(`Basic colors:`,`B`)}</span
        >
        ${this.renderCells(`basic`,El)}
        <span class="label custom" id="custom-label"
          >${P(`Custom colors:`,`C`)}</span
        >
        ${this.renderCells(`custom`,this.customColors)}
        <paint-button
          class="define"
          tabindex="0"
          aria-disabled="${F(this.expanded?`true`:void 0)}"
          @click="${()=>this.expand()}"
          >${P(`Define Custom Colors >>`,`D`)}</paint-button
        >
        <paint-button
          class="ok"
          default-button
          tabindex="0"
          @click="${()=>this.onOk()}"
          >OK</paint-button
        >
        <paint-button
          class="cancel"
          tabindex="0"
          @click="${()=>this.onCancel()}"
          >Cancel</paint-button
        >
      </div>
    </paint-window>`}renderExpanded(){let{hls:e,rgb:t,texts:n}=this.fields,{cross:r}=this;return h`${Ey.map(e=>h`<div
            class="field-place"
            style="${E({left:`${T3[e].x}px`,top:`${T3[e].y}px`})}"
          >
            ${T0({name:e,value:n[e],className:`field`,label:T3[e].label,height:20,onInput:t=>this.onFieldInput(e,t)})}
          </div>`)}
      ${Ey.map(e=>{let{caption:t,mnemonic:n,x:r,y:i}=T3[e];return h`<span
          class="label field-label"
          data-field="${e}"
          aria-hidden="true"
          style="${E({left:`${r-64}px`,top:`${i+4}px`})}"
          >${P(t,n)}</span
        >`})}
      <div class="matrix-frame sunken">
        <div
          class="colors"
          style="${E({width:`${Cv.width}px`,height:`${Cv.height}px`})}"
          @pointerdown="${e=>this.onColorsPress(e,`matrix`)}"
          @pointermove="${e=>this.onColorsMove(e,`matrix`)}"
          @pointerup="${e=>this.onColorsRelease(e,`matrix`)}"
          @pointercancel="${this.onColorsEnd}"
          @lostpointercapture="${this.onColorsEnd}"
          @contextmenu="${t6}"
        >
          <canvas
            class="matrix"
            width="${Cv.width}"
            height="${Cv.height}"
          ></canvas>
          ${this.drag===`matrix`?``:h`<svg
                  class="cross"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                  style="${E({left:`${r.x-10}px`,top:`${r.y-10}px`})}"
                >
                  <path d="${E3}" />
                </svg>`}
        </div>
      </div>
      <div class="bar-frame sunken">
        <div
          class="colors"
          style="${E({width:`${wv.width}px`,height:`${wv.height}px`})}"
          @pointerdown="${e=>this.onColorsPress(e,`bar`)}"
          @pointermove="${e=>this.onColorsMove(e,`bar`)}"
          @pointerup="${e=>this.onColorsRelease(e,`bar`)}"
          @pointercancel="${this.onColorsEnd}"
          @lostpointercapture="${this.onColorsEnd}"
          @contextmenu="${t6}"
        >
          <canvas
            class="bar"
            width="${wv.width}"
            height="${wv.height}"
          ></canvas>
        </div>
      </div>
      <svg
        class="arrow"
        viewBox="0 0 5 9"
        aria-hidden="true"
        style="${E({top:`${8+function(e){return 186-function(e,t){return Math.floor((2*e+t-1)/480)}(e*186,240)}(e.l)-4}px`})}"
      >
        <path d="${e6}" />
      </svg>
      <div class="sample sunken" role="img" aria-label="${this.describe(t)}">
        <div
          style="${E({"background-color":vy(t)})}"
        ></div>
      </div>
      <span class="label sample-label" aria-hidden="true"
        ><span class="color">Color</span
        ><span class="solid">|S<span class="mnemonic">o</span>lid</span></span
      >
      <paint-button
        class="add"
        tabindex="0"
        @click="${()=>this.addCustomColor()}"
        >${P(`Add to Custom Colors`,`A`)}</paint-button
      >`}renderCells(e,t){let n=this.focusCells[e],r=hy(n),i=+(n%8%2!=0);return h`<div
      class="cells ${e}"
      data-group="${e}"
      role="listbox"
      tabindex="0"
      aria-labelledby="${e}-label"
      aria-activedescendant="${e}-${n}"
      @pointerdown="${t=>this.onCellPress(t,e)}"
    >
      ${t.map((t,n)=>{let{x:r,y:i}=hy(n),a=this.chosen.group===e&&this.chosen.index===n;return h`<div
          class="cell ${a?`chosen`:``}"
          id="${e}-${n}"
          role="option"
          aria-selected="${a}"
          aria-label="${this.describe(nu(t))}"
          data-index="${n}"
          style="${E({left:`${r}px`,top:`${i}px`,"background-color":t})}"
        ></div>`})}
      <svg
        class="focus-frame"
        viewBox="0 0 26 23"
        aria-hidden="true"
        style="${E({left:`${r.x-3}px`,top:`${r.y-3}px`})}"
      >
        <defs>
          <pattern
            id="${e}-dots"
            width="2"
            height="2"
            patternUnits="userSpaceOnUse"
            patternTransform="translate(${i} 0)"
          >
            <path fill="white" d="M0,0h1v1H0zM1,1h1v1H1z" />
          </pattern>
        </defs>
        <path
          fill="url(#${e}-dots)"
          fill-rule="evenodd"
          d="M0,0h26v23H0zM1,1v21h24V1z"
        />
      </svg>
    </div>`}describe({r:e,g:t,b:n}){return`Red ${e}, Green ${t}, Blue ${n}`}getMnemonics(){let e={b:()=>this.focusGroup(`basic`),c:()=>this.focusGroup(`custom`)};if(!this.expanded)return{...e,d:()=>this.expand(),o:()=>this.focusGroup(`basic`)};let t=Object.fromEntries(Ey.map(e=>[T3[e].mnemonic.toLowerCase(),()=>this.focusField(e)]));return{...e,...t,a:()=>this.addCustomColor(),o:()=>void 0}}async expand(){this.expanded||(this.expanded=!0,await this.updateComplete,function(e,t){let n=rr(e),r=t?.getBoundingClientRect?.();n&&r&&sr(n,r)}(this,this.window),this.focusField(`h`))}addCustomColor(){var e;let t=[...this.customColors];t[this.addTarget]=vy(this.fields.rgb),this.addTarget=(e=this.addTarget)<8?e+8:(e+1)%8,this.customColors=t,this.onCustomColorsChange?.(t)}getField(e){return this.shadowRoot?.querySelector(`input[name="${e}"]`)}focusField(e){let t=this.getField(e);t?.focus(),t?.select()}onFieldInput(e,t){let{fields:n,refused:r}=function(e,t,n){if(!/^\d*$/.test(n))return{fields:e,refused:`not-a-digit`};if(n.length>3)return{fields:e,refused:`too-long`};if(n===``)return{fields:{...e,texts:{...e.texts,[t]:``}}};let r=by[t],i=Number(n),a=Math.min(i,r),o=i>r?`${r}`:n,s=e2(t)?r2({...e.hls,[t]:a}):n2({...e.rgb,[t]:a});return{fields:{...s,texts:{...s.texts,[t]:o}}}}(this.fields,e,t);this.moveCross({type:`type`,field:e,text:t,refused:!!r},n),this.fields=n;let i=this.getField(e),a=n.texts[e];i&&i.value!==a&&(i.value=a);let o=function(e,t){return e===`not-a-digit`?[0,t]:e===`too-long`?[t,t]:void 0}(r,a.length);o&&i?.setSelectionRange(...o)}onFocusOut(e){let t=e.target.name;t&&Ey.includes(t)&&(this.fields=function(e,t){if(e.texts[t]!==``)return e;let n=e2(t)?e.hls[t]:e.rgb[t];return{...e,texts:{...e.texts,[t]:`${n}`}}}(this.fields,t))}getColorsPoint(e,{x:t,y:n}){let{left:r,top:i}=e.getBoundingClientRect();return{x:Math.floor(t-r),y:Math.floor(n-i)}}getColors(e){return(e===`matrix`?this.matrix:this.bar)?.parentElement}takeColorsPoint(e,t){let{hls:n}=this.fields,r=r2(e===`matrix`?{...n,...sy(t)}:{...n,l:function(e){return Math.round((186-ay(e,186))*240/186)}(t.y)});this.moveCross(e===`matrix`?{type:`press`,point:t}:{type:`other`},r),this.fields=r}moveCross(e,t){this.cross=function(e,t,n,r){let i=iy(r);switch(t.type){case`press`:return{x:ay(t.point.x,174),y:ay(t.point.y,186)};case`type`:return t.refused||t.text===``||t.field===`l`?e:t.field===`h`?{x:i.x,y:e.y}:t.field===`s`?{x:e.x,y:i.y}:i;case`cell`:return n.h===r.h&&n.s===r.s?e:i;default:return e}}(this.cross,e,this.fields.hls,t.hls)}onColorsPress(e,t){if(e.button!==0||this.dragPointer!==void 0)return;let n=this.getColorsPoint(e.currentTarget,r6(e));oy(n,t===`matrix`?Cv:wv)&&(e.currentTarget.setPointerCapture(e.pointerId),this.drag=t,this.dragPointer=e.pointerId,this.colorsDrag={phase:`held`,leftHeld:!0},addEventListener(`pointermove`,this.onPageMove,n6),addEventListener(`pointerdown`,this.onPagePress,n6),this.takeColorsPoint(t,n))}onColorsMove(e,t){if(this.drag===t&&e.pointerId===this.dragPointer){let{button:t,buttons:n,pointerType:r}=e;this.followDrag({type:`move`,button:t,buttons:n,pointerType:r},r6(e))}}onColorsRelease(e,t){this.drag===t&&e.pointerId===this.dragPointer&&this.followDrag({type:`release`},r6(e))}followDrag(e,t){let n=this.drag,r=this.colorsDrag,i=n&&this.getColors(n);if(!n||!r||!i)return;let a=function(e,t){switch(e.phase){case`held`:return dy(e,t);case`menu`:return fy(e,t);case`loose`:return py(e,t)}}(r,e);a.opensMenu&&!(t&&this.openDragMenu(i,t))&&(a={drag:r,takesPoint:!0,opensMenu:!1}),a.takesPoint&&t&&this.takeColorsPoint(n,this.getColorsPoint(i,t)),a.drag?this.colorsDrag=a.drag:this.endDrag()}endDrag(){this.drag=void 0,this.dragPointer=void 0,this.colorsDrag=void 0,removeEventListener(`pointermove`,this.onPageMove,n6),removeEventListener(`pointerdown`,this.onPagePress,n6)}openDragMenu(e,t){return!!this.window&&function(e,t,n,r){return!!p3.find(t=>t.window===e)?.openMenuOf(t,n,r)}(this.window,e,t,e=>this.followDrag({type:`menu-closed`,byEscape:e},this.lastPointer))}getGroup(e){return this.shadowRoot?.querySelector(`.cells.${e}`)}focusGroup(e){this.getGroup(e)?.focus()}choose(e,t){this.chosen={group:e,index:t},e===`custom`&&(this.addTarget=t);let n=n2(nu((e===`basic`?El:this.customColors)[t]));this.moveCross({type:`cell`},n),this.fields=n}onCellPress(e,t){let n=e.target.closest?.(`.cell`);if(e.button!==0||!n)return;let r=Number(n.dataset.index);this.choose(t,r),this.focusCells={...this.focusCells,[t]:r},this.focusGroup(t)}onCellKey(e){let t=a6(e.composedPath()[0]);if(!t||e.altKey||e.ctrlKey||e.metaKey)return;let n=this.focusCells[t];if(e.key===` `){e.preventDefault(),this.choose(t,n);return}let r=function(e,t,n){let r=e%8,i=Math.floor(e/8);switch(t){case`ArrowLeft`:return r>0?e-1:e;case`ArrowRight`:return r<7?e+1:e;case`ArrowUp`:return i>0?e-8:e;case`ArrowDown`:return i<n-1?e+8:e;case`Home`:return 0;case`End`:return n*8-1}}(n,e.key,my[t]);r!==void 0&&(e.preventDefault(),this.focusCells={...this.focusCells,[t]:r})}onOk(){let{rgb:e}=this.fields,t=nu(this.color),n=e.r===t.r&&e.g===t.g&&e.b===t.b;this.dispatchEvent(new CustomEvent(`close`,{detail:{color:n?this.color:vy(e)}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};N([y({type:String,attribute:!1})],z.prototype,`color`,void 0),N([y({attribute:!1})],z.prototype,`customColors`,void 0),N([y({attribute:!1})],z.prototype,`onCustomColorsChange`,void 0),N([b()],z.prototype,`fields`,void 0),N([b()],z.prototype,`expanded`,void 0),N([b()],z.prototype,`chosen`,void 0),N([b()],z.prototype,`focusCells`,void 0),N([x(`paint-window`)],z.prototype,`window`,void 0),N([x(`canvas.matrix`)],z.prototype,`matrix`,void 0),N([x(`canvas.bar`)],z.prototype,`bar`,void 0),N([b()],z.prototype,`drag`,void 0),N([b()],z.prototype,`cross`,void 0),z=N([v(`paint-dialog-edit-colors`)],z);function a6(e){return e?.dataset?.group}var o6=class extends _{constructor(...e){super(...e),this.modes=[{value:`flip-horizontal`,text:`Flip horizontal`,mnemonic:`F`},{value:`flip-vertical`,text:`Flip vertical`,mnemonic:`v`},{value:`rotate`,text:`Rotate by angle`,mnemonic:`R`}],this.selectedMode=this.modes[0].value,this.degrees=[{value:90,mnemonic:`9`},{value:180,mnemonic:`1`},{value:270,mnemonic:`2`}],this.selectedDegree=this.degrees[0].value,this.keys=new Ti(this,{cancel:()=>this.onCancel(),titleMenu:s0(this),mnemonic:e=>hn({f:()=>this.chooseMode(`flip-horizontal`),v:()=>this.chooseMode(`flip-vertical`),r:()=>this.chooseMode(`rotate`),...this.selectedMode===`rotate`?{9:()=>this.chooseDegree(90),1:()=>this.chooseDegree(180),2:()=>this.chooseDegree(270)}:{}})(e)})}static get styles(){return o`
      ${vv}
      ${yv}

      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      .content {
        display: flex;
        padding: 11px 11px 12px;
      }

      /*
       * Measured in Windows 95 Paint: the dialog is 306 by 201 pixels; the
       * group is 194 by 153 pixels, 11 pixels from the left and the upper
       * edge of the dialog's area and 12 pixels above its lower edge, and
       * its first option button lies 22 pixels below its top. OK lies 16
       * pixels below the area's top, 8 pixels right of the group.
       */
      paint-window {
        width: 306px;
      }

      fieldset {
        width: 194px;
        height: 153px;
        padding-top: 7px;
      }

      /*
       * Measured in Windows 95 Paint: Flip horizontal (116 pixels wide), Flip
       * vertical and Rotate by angle (108 pixels wide) are 15 pixels high, one
       * every 21 pixels; the angles are 16 pixels high and 45, 47 and 50 pixels
       * wide, 54 pixels further right, from 65 pixels below Flip horizontal,
       * one every 21 pixels. A wider caption widens its control up to its
       * neighbour or the group's edge (the app's own, for fonts wider than the
       * original's).
       */
      .options {
        position: relative;
        width: 174px;
        height: 123px;
      }

      .options > .option-button {
        position: absolute;
        left: 0;
      }

      .flip-horizontal {
        top: 0;
        min-width: 116px;
        max-width: 183px;
      }

      .flip-vertical {
        top: 21px;
        min-width: 108px;
        max-width: 183px;
      }

      .rotate {
        top: 42px;
        min-width: 108px;
        max-width: 183px;
      }

      .options > .degree {
        left: 54px;
        max-width: 129px;
      }

      .degree-90 {
        top: 65px;
        min-width: 45px;
      }

      .degree-180 {
        top: 86px;
        min-width: 47px;
      }

      .degree-270 {
        top: 107px;
        min-width: 50px;
      }

      .buttons {
        width: 75px;
        display: flex;
        flex-direction: column;
        margin-left: 8px;
        padding-top: 5px;
      }

      .buttons paint-button {
        margin-bottom: 5px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}firstUpdated(e){super.firstUpdated(e),yr(this,e=>gr(this,e,mr)),bn(this,`input`)}render(){return h`
      <paint-window
        caption="Flip and Rotate"
        help
        close
        @mousedown="${yn}"
      >
        <div class="content">
          <div>
            <fieldset>
              <legend>Flip or rotate</legend>
              <div class="options">
                ${this.modes.map(e=>hv({name:`mode`,value:e.value,caption:e.text,mnemonic:e.mnemonic,height:15,className:e.value,goesRound:!1,checked:e.value===this.selectedMode,onChange:()=>this.selectedMode=e.value}))}
                ${this.degrees.map(e=>hv({name:`degree`,value:e.value.toString(),caption:`${e.value}°`,mnemonic:e.mnemonic,className:`degree degree-${e.value}`,checked:e.value===this.selectedDegree,disabled:this.selectedMode!==`rotate`,onChange:()=>this.selectedDegree=e.value}))}
              </div>
            </fieldset>
          </div>
          <div class="buttons">
            <paint-button @click="${()=>this.onOk()}" tabindex="0">
              OK
            </paint-button>
            <paint-button @click="${()=>this.onCancel()}" tabindex="0">
              Cancel
            </paint-button>
          </div>
        </div>
      </paint-window>
    `}chooseMode(e){this.selectedMode=e,xn(this,`input[value="${e}"]`)}chooseDegree(e){this.selectedDegree=e,xn(this,`input[value="${e}"]`)}getFlipRotateParams(){return this.selectedMode===`rotate`?{action:`rotate`,param:this.selectedDegree}:{action:`flip`,param:this.selectedMode===`flip-horizontal`?`horizontal`:`vertical`}}onOk(){this.dispatchEvent(new CustomEvent(`close`,{detail:this.getFlipRotateParams()}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};N([b()],o6.prototype,`selectedMode`,void 0),N([b()],o6.prototype,`selectedDegree`,void 0),o6=N([v(`paint-dialog-flip-and-rotate`)],o6);function s6(e=document){let t={capture:!0},n=()=>{e.removeEventListener(`contextmenu`,r,t),e.removeEventListener(`pointerdown`,n,t)},r=e=>{e.preventDefault(),n()};e.addEventListener(`contextmenu`,r,t),e.addEventListener(`pointerdown`,n,t)}var c6=new Set([`pointerdown`,`pointerup`,`mousedown`,`mouseup`,`click`,`auxclick`,`dblclick`,`contextmenu`]),l6=2;function u6(e){return(e.own?d6(e):void 0)||(e.cancelled&&!c6.has(e.type)?`pass`:`swallow`)}function d6({type:e,button:t,buttons:n,cancelled:r}){if(e===`pointerup`)return r?`finish`:`place`;if(e===`lostpointercapture`)return r?`swallow`:`finish`;if(e===`pointermove`&&n===0||e===`pointercancel`)return`finish`;if(e===`pointermove`)return r?t===l6?`swallow`:void 0:t===0?`place-held`:t===l6?`cancel`:`follow`}function f6({type:e,fromPointer:t,elapsed:n}){return[`click`,`auxclick`,`contextmenu`].includes(e)&&t&&n<100}var p6={above:2,height:49},m6=`paint-tool, paint-inset-container, paint-color-picker, paint-color-switcher`,h6=58;function g6(e){let t=e.shadowRoot?.querySelector(`div.work-area`)?.getBoundingClientRect()??new DOMRect,n=t=>e.shadowRoot?.querySelector(`paint-tool-bar.color-box.${t}`)?.getBoundingClientRect(),r=n(`bottom`)?.top??t.bottom-p6.height,i=e=>({corner:{x:e,y:t.top},room:t.height}),a=e=>({corner:{x:t.left,y:e},room:t.width});return{left:i(t.left),right:i(t.right-h6),bottom:a(r-p6.above),top:a(n(`top`)?.top??t.top)}}function _6(e,t){let n=e.drawingContext.view[mo(t)];return n.docked?{...n,offset:Eo(n.side,n.offset,n.docked?g6(e)[n.side].room:0)}:is(t,n,0,ca(e))}function v6(e,t){let n=_6(e,t);return n.docked?n.offset:0}var y6=!1;function b6(e,t,n){let r=_6(e,t);if(n.button!==0||n.pointerType===`touch`||!r.docked)return;let{corner:i}=g6(e)[r.side],a=bo(r.side,i,r.offset),o={x:n.clientX-a.x,y:n.clientY-a.y};!x6(n)&&So(t,r.side,o)&&S6(e,t,n)}function x6(e){return e.composedPath().some(e=>e instanceof Element&&e.matches(m6))}function S6(e,t,n){if(n.preventDefault(),n.stopPropagation(),y6)return;y6=!0,s6();let r=g6(e),i=function(e){return ra(e)??sa}(e),a=oa(e),o={bar:t,docks:r,place:function(e,t){return e.docked?e:{docked:!1,...ea(e,t)}}(_6(e,t),i),pointer:to({x:n.clientX,y:n.clientY},a)},s=document.createElement(`paint-bar-outline`);e.shadowRoot?.append(s),e.setPointerCapture?.(n.pointerId);let c=o.pointer,l=!1,u=!0,d,f=()=>{u&&(d=wo(o,c,l),s.box={...d.box,...Ei(d.box,i)},s.thin=d.docks)},p=()=>{e.hasPointerCapture?.(n.pointerId)&&e.releasePointerCapture(n.pointerId)},m=()=>{u=!1,s.remove(),p()},ee=()=>{m(),y6=!1;for(let e of w6)globalThis.removeEventListener(e,ne,!0);globalThis.removeEventListener(`keydown`,re,!0),globalThis.removeEventListener(`keyup`,re,!0),globalThis.removeEventListener(`blur`,ee),document.removeEventListener(`visibilitychange`,ee),C6()},te=()=>{if(u){let n=function(e,t){if(e.docked)return e;let{x:n,y:r}=Ei(e,t);return{docked:!1,x:Math.round(n),y:Math.round(r)}}(function(e,t){if(!t.docks)return{docked:!1,x:t.box.x,y:t.box.y};let{box:n,side:r}=t,i=bo(r,e[r].corner,0);return{docked:!0,side:r,offset:Eo(r,yo(r)?n.y-i.y:n.x-i.x,e[r].room)}}(r,d),i);e.drawingContext.view[mo(t)]=is(t,n,n.docked?r[n.side].room:0,ca(e)),hl(e.drawingContext.view),k(e)}m()},ne=e=>{let t=e instanceof PointerEvent?e:void 0,r=u6({type:e.type,button:t?.button??e.button??-1,buttons:t?.buttons??0,own:e instanceof PointerEvent&&e.pointerId===n.pointerId,cancelled:!u});r!==`pass`&&(e.stopImmediatePropagation(),e.preventDefault()),r===`place`?(te(),ee()):r===`place-held`?te():r===`finish`?ee():r===`cancel`?m():r===`follow`&&t&&(c=to({x:t.clientX,y:t.clientY},a),f())},re=e=>{e.type===`keydown`&&(e.stopImmediatePropagation(),e.preventDefault()),e.key===`Escape`&&e.type===`keydown`?m():e.key===`Control`&&(l=e.type===`keydown`,f())};for(let e of w6)globalThis.addEventListener(e,ne,!0);globalThis.addEventListener(`keydown`,re,!0),globalThis.addEventListener(`keyup`,re,!0),globalThis.addEventListener(`blur`,ee),document.addEventListener(`visibilitychange`,ee),f()}function C6(){let e=[`click`,`auxclick`,`contextmenu`],t=performance.now(),n=e=>{let{detail:n=0,pointerId:r=-1}=e;f6({type:e.type,fromPointer:n>0||r>0,elapsed:performance.now()-t})&&(e.stopImmediatePropagation(),e.preventDefault())},r=()=>{clearTimeout(i);for(let t of e)globalThis.removeEventListener(t,n,!0);globalThis.removeEventListener(`pointerdown`,r,!0),globalThis.removeEventListener(`keydown`,r,!0)},i=setTimeout(r,100);for(let t of e)globalThis.addEventListener(t,n,!0);globalThis.addEventListener(`pointerdown`,r,!0),globalThis.addEventListener(`keydown`,r,!0)}var w6=[`pointerdown`,`pointermove`,`pointerup`,`pointercancel`,`pointerover`,`pointerout`,`pointerenter`,`pointerleave`,`gotpointercapture`,`lostpointercapture`,`mousedown`,`mousemove`,`mouseup`,`click`,`auxclick`,`dblclick`,`contextmenu`],T6=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.bar=`toolBox`,this.resize=()=>this.requestUpdate(),this.mover={getPlace:()=>{let e=_6(this.getHost(),this.bar);return e.docked?{x:0,y:0}:{x:e.x,y:e.y}},setPlace:({x:e,y:t},n)=>{let{view:r}=this.drawingContext;r[mo(this.bar)]=is(this.bar,{docked:!1,x:e,y:t},0,ca(this.getHost())),n&&hl(r),k(this)}}}static get styles(){return o`
      paint-window {
        top: 0;
        left: 0;
        /* Below the menus, which open over it. */
        z-index: calc(var(--z-index-menu) - 1);
        touch-action: none;
      }

      /* One silver row below the title bar. */
      .content {
        margin-top: 1px;
        overflow: hidden;
      }

      /*
       * Measured in Windows 95 Paint: the bar lies 3 columns and 19 rows
       * inside the window, so the window's silver row and its title bar's
       * last row cover the first two rows of the tool box, as the line at
       * the top of its column does while it is docked.
       */
      paint-tool-box {
        margin-top: -2px;
        height: 271px;
      }

      paint-color-box {
        margin-top: 7px;
      }
    `}connectedCallback(){super.connectedCallback(),globalThis.addEventListener(`resize`,this.resize),this.stopHearingArea=da(this,this.resize),this.stopHearingActivity=function(e){return pa.add(e),()=>pa.delete(e)}(()=>this.requestUpdate())}disconnectedCallback(){super.disconnectedCallback(),globalThis.removeEventListener(`resize`,this.resize),this.stopHearingArea?.(),this.stopHearingActivity?.()}onPointerDown(e){e.composedPath().some(e=>e instanceof Element&&e.matches(`paint-window-title-bar-button`))||x6(e)||(e.button===0?S6(this.getHost(),this.bar,e):e.stopPropagation())}getHost(){return this.getRootNode().host}hide(){gl(this.drawingContext,this.bar,!1),k(this)}render(){let e=_6(this.getHost(),this.bar),t=e.docked?{x:0,y:0}:e,{width:n,height:r}=xo({...t,..._o[this.bar]});return h`
      <paint-window
        caption="${this.bar===`toolBox`?`Tools`:`Colors`}"
        tool
        bar
        close
        ?inactive="${!function(e,t){return e===0&&!t}(+!!w(this),fa)}"
        .mover="${this.mover}"
        style="${E({transform:`translate(${t.x}px, ${t.y}px)`,width:`${n}px`,height:`${r}px`})}"
        @pointerdown="${{handleEvent:e=>this.onPointerDown(e),capture:!0}}"
        @contextmenu="${e=>e.preventDefault()}"
        @close="${this.hide}"
      >
        <div class="content">
          ${this.bar===`toolBox`?h`<paint-tool-box
                  .drawingContext="${this.drawingContext}"
                ></paint-tool-box>`:h`<paint-color-box
                  .drawingContext="${this.drawingContext}"
                ></paint-color-box>`}
        </div>
      </paint-window>
    `}};N([y({type:Object})],T6.prototype,`drawingContext`,void 0),N([y()],T6.prototype,`bar`,void 0),T6=N([v(`paint-dialog-floating-bar`)],T6);var E6={group:`stretch`,unit:`%`,smallest:1,largest:500,notANumber:`Please enter an integer.`},eb={group:`skew`,unit:`Degrees`,smallest:0,largest:89,notANumber:`Please enter a positive integer.`},tb=[{...eb,name:`skewHorizontal`,horizontal:!0,caption:`Horizontal:`,mnemonic:`o`,choice:`Skew horizontally`,label:`Skew horizontally, in degrees`},{...eb,name:`skewVertical`,horizontal:!1,caption:`Vertical:`,mnemonic:`e`,choice:`Skew vertically`,label:`Skew vertically, in degrees`},{...E6,name:`stretchVertical`,horizontal:!1,caption:`Vertical:`,mnemonic:`V`,choice:`Stretch vertically`,label:`Stretch vertically, in percent`},{...E6,name:`stretchHorizontal`,horizontal:!0,caption:`Horizontal:`,mnemonic:`H`,choice:`Stretch horizontally`,label:`Stretch horizontally, in percent`}];function nb(e,t){if(!/^\s*[+-]?\d+\s*$/.test(t))return e.notANumber;let n=Number(t);return n<e.smallest||n>e.largest?`Please enter an integer between ${e.smallest} and ${e.largest}.`:t.trim().startsWith(`-`)?e.notANumber:void 0}var rb={x:27,y:78},ib=class extends _{constructor(...e){super(...e),this.stretchHorizontal=!0,this.skewHorizontal=!0,this.values={stretchHorizontal:`100`,stretchVertical:`100`,skewHorizontal:`0`,skewVertical:`0`},this.keys=new Ti(this,{cancel:()=>this.onCancel(),titleMenu:s0(this),mnemonic:e=>{let t=function(e){let t=Et(e);return tb.find(({mnemonic:e})=>e.toLowerCase()===t)}(e);return t&&(()=>this.chooseByMnemonic(t))}})}static get styles(){return o`
      ${vv}
      ${tv}

      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      /*
       * Measured in Windows 95 Paint: the dialog shows the font of the other
       * dialogs, 8 points high, and its parts lie at fixed places that leave
       * room for that font only. The text takes the application's font
       * family; a font of up to 11 pixels keeps its size, so that a face
       * made for 8 points that is drawn on whole pixels at 11 is not
       * scaled, and a larger one is drawn at 8 points, so that its captions
       * do not run into the fields (the app's own).
       */
      .content {
        position: relative;
        width: 378px;
        height: 245px;
        font-size: min(1em, max(8pt, 22px - 1em));
      }

      .content > * {
        position: absolute;
        box-sizing: border-box;
        margin: 0;
      }

      /* An etched frame: a dark line with a light one right of and below it. */
      .group {
        left: 11px;
        width: 270px;
        height: 103px;
        border: 1px solid var(--button-dark);
        border-right-color: var(--button-light);
        border-bottom-color: var(--button-light);
        box-shadow:
          inset 1px 1px var(--button-light),
          inset -1px -1px var(--button-dark);
      }

      .group.stretch {
        top: 17px;
      }

      .group.skew {
        top: 131px;
      }

      .caption {
        left: 18px;
        height: 13px;
        padding: 0 2px 0 3px;
        line-height: 13px;
        background-color: var(--button-face);
      }

      .caption.stretch {
        top: 11px;
      }

      .caption.skew {
        top: 125px;
      }

      svg {
        left: 23px;
        width: 32px;
        height: 32px;
        shape-rendering: crispEdges;
      }

      svg.stretch-horizontal {
        top: 33px;
      }

      svg.stretch-vertical {
        top: 73px;
      }

      svg.skew-horizontal {
        top: 146px;
      }

      svg.skew-vertical {
        top: 187px;
      }

      /*
       * A wider caption widens its control up to the field beside it (the
       * app's own, for fonts wider than the original's).
       */
      .option-button {
        left: 74px;
        min-width: 69px;
        max-width: 78px;
      }

      /*
       * Measured in Windows 95 Paint: the fields are 66 by 23 pixels. A
       * press on a disabled field leaves the focus where it is (a click on
       * the disabled field of Vertical left the focus on Horizontal).
       */
      .edit-control {
        width: 66px;
      }

      /*
       * Measured in Windows 95 Paint: the field of the first radio button
       * lies one pixel further right than the other three.
       */
      input.stretchHorizontal {
        left: 153px;
        top: 42px;
      }

      input.stretchVertical,
      input.skewHorizontal,
      input.skewVertical {
        left: 152px;
      }

      .option-button.stretchHorizontal {
        top: 44px;
        max-width: 79px;
      }

      input.stretchVertical {
        top: 81px;
      }

      .option-button.stretchVertical {
        top: 83px;
      }

      input.skewHorizontal {
        top: 156px;
      }

      .option-button.skewHorizontal {
        top: 158px;
      }

      input.skewVertical {
        top: 195px;
      }

      .option-button.skewVertical {
        top: 197px;
      }

      .unit {
        left: 224px;
        height: 13px;
        line-height: 13px;
      }

      .unit.stretchHorizontal {
        top: 46px;
      }

      .unit.stretchVertical {
        top: 85px;
      }

      .unit.skewHorizontal {
        top: 159px;
      }

      .unit.skewVertical {
        top: 198px;
      }

      paint-button {
        left: 291px;
      }

      paint-button.ok {
        top: 13px;
      }

      paint-button.cancel {
        top: 41px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>{gr(this,this.window,rb),this.radios?.[0]?.focus()})}render(){return h`<paint-window
      caption="Stretch and Skew"
      help
      close
      @mousedown="${yn}"
    >
      <div class="content">
        <div class="group stretch"></div>
        <span class="caption stretch">Stretch</span>
        <svg class="stretch-horizontal" viewBox="0 0 32 32" aria-hidden="true">
          <path fill="#000000" d="M31,10h1v19H31zM0,29h32v1H0z" />
          <path fill="#c0c0c0" d="M30,11h1v17H30zM1,28h30v1H1z" />
          <path fill="#808080" d="M0,10h31v1H0zM0,11h1v18H0z" />
          <path
            fill="#ff0000"
            d="M9,1h1v1H9zM22,1h1v1H22zM8,2h2v1H8zM22,2h2v1H22zM7,3h3v1H7zM22,3h3v1H22zM6,4h20v1H6zM7,5h3v1H7zM22,5h3v1H22zM8,6h2v1H8zM22,6h2v1H22zM9,7h1v1H9zM22,7h1v1H22z"
          />
          <path fill="#ffffff" d="M1,11h29v17H1z" />
        </svg>
        <svg class="stretch-vertical" viewBox="0 0 32 32" aria-hidden="true">
          <path fill="#000000" d="M20,0h1v31H20zM1,31h20v1H1z" />
          <path fill="#c0c0c0" d="M19,1h1v29H19zM2,30h18v1H2z" />
          <path fill="#808080" d="M1,0h19v1H1zM1,1h1v30H1z" />
          <path
            fill="#ff0000"
            d="M27,6h1v1H27zM26,7h3v1H26zM25,8h5v1H25zM24,9h7v1H24zM27,10h1v12H27zM24,22h7v1H24zM25,23h5v1H25zM26,24h3v1H26zM27,25h1v1H27z"
          />
          <path fill="#ffffff" d="M2,1h17v29H2z" />
        </svg>
        ${this.renderRow(`stretch`,!0)} ${this.renderRow(`stretch`,!1)}
        <div class="group skew"></div>
        <span class="caption skew">Skew</span>
        <svg class="skew-horizontal" viewBox="0 0 32 32" aria-hidden="true">
          <path
            fill="#000000"
            d="M31,13h1v2H31zM30,15h1v1H30zM29,16h1v1H29zM28,17h1v1H28zM27,18h1v1H27zM26,19h1v1H26zM25,20h1v1H25zM24,21h1v1H24zM23,22h1v1H23zM22,23h1v1H22zM21,24h1v1H21zM20,25h1v1H20zM19,26h1v1H19zM18,27h1v1H18zM17,28h1v1H17zM0,29h17v1H0z"
          />
          <path
            fill="#c0c0c0"
            d="M30,14h1v1H30zM29,15h1v1H29zM28,16h1v1H28zM27,17h1v1H27zM26,18h1v1H26zM25,19h1v1H25zM24,20h1v1H24zM23,21h1v1H23zM22,22h1v1H22zM21,23h1v1H21zM20,24h1v1H20zM19,25h1v1H19zM18,26h1v1H18zM17,27h1v1H17zM1,28h16v1H1z"
          />
          <path
            fill="#808080"
            d="M15,13h16v1H15zM14,14h1v1H14zM13,15h1v1H13zM12,16h1v1H12zM11,17h1v1H11zM10,18h1v1H10zM9,19h1v1H9zM8,20h1v1H8zM7,21h1v1H7zM6,22h1v1H6zM5,23h1v1H5zM4,24h1v1H4zM3,25h1v1H3zM2,26h1v1H2zM1,27h1v1H1zM0,28h1v1H0z"
          />
          <path
            fill="#ff0000"
            d="M19,3h1v1H19zM19,4h2v1H19zM19,5h3v1H19zM6,6h17v1H6zM19,7h3v1H19zM19,8h2v1H19zM19,9h1v1H19z"
          />
          <path
            fill="#ffffff"
            d="M15,14h15v1H15zM14,15h15v1H14zM13,16h15v1H13zM12,17h15v1H12zM11,18h15v1H11zM10,19h15v1H10zM9,20h15v1H9zM8,21h15v1H8zM7,22h15v1H7zM6,23h15v1H6zM5,24h15v1H5zM4,25h15v1H4zM3,26h15v1H3zM2,27h15v1H2z"
          />
        </svg>
        <svg class="skew-vertical" viewBox="0 0 32 32" aria-hidden="true">
          <path
            fill="#000000"
            d="M17,0h1v20H17zM16,20h1v1H16zM15,21h1v1H15zM14,22h1v1H14zM13,23h1v1H13zM12,24h1v1H12zM11,25h1v1H11zM10,26h1v1H10zM9,27h1v1H9zM8,28h1v1H8zM7,29h1v1H7zM6,30h1v1H6zM5,31h1v1H5z"
          />
          <path
            fill="#c0c0c0"
            d="M16,1h1v19H16zM15,20h1v1H15zM14,21h1v1H14zM13,22h1v1H13zM12,23h1v1H12zM11,24h1v1H11zM10,25h1v1H10zM9,26h1v1H9zM8,27h1v1H8zM7,28h1v1H7zM6,29h1v1H6z"
          />
          <path
            fill="#808080"
            d="M16,0h1v1H16zM15,1h1v1H15zM14,2h1v1H14zM13,3h1v1H13zM12,4h1v1H12zM11,5h1v1H11zM10,6h1v1H10zM9,7h1v1H9zM8,8h1v1H8zM7,9h1v1H7zM6,10h1v1H6zM5,11h1v20H5z"
          />
          <path
            fill="#ff0000"
            d="M24,7h1v1H24zM23,8h3v1H23zM22,9h5v1H22zM21,10h7v1H21zM24,11h1v13H24z"
          />
          <path
            fill="#ffffff"
            d="M15,2h1v1H15zM14,3h2v1H14zM13,4h3v1H13zM12,5h4v1H12zM11,6h5v1H11zM10,7h6v1H10zM9,8h7v1H9zM8,9h8v1H8zM7,10h9v1H7zM6,11h10v9H6zM6,20h9v1H6zM6,21h8v1H6zM6,22h7v1H6zM6,23h6v1H6zM6,24h5v1H6zM6,25h4v1H6zM6,26h3v1H6zM6,27h2v1H6zM6,28h1v1H6z"
          />
        </svg>
        ${this.renderRow(`skew`,!0)} ${this.renderRow(`skew`,!1)}
        <paint-button class="ok" tabindex="0" @click="${this.onOk}"
          >OK</paint-button
        >
        <paint-button class="cancel" tabindex="0" @click="${this.onCancel}"
          >Cancel</paint-button
        >
      </div>
    </paint-window>`}renderRow(e,t){let n=tb.find(n=>n.group===e&&n.horizontal===t),r=this.isHorizontal(e)===t;return h`
      ${hv({name:e,caption:n.caption,mnemonic:n.mnemonic,checked:r,className:n.name,label:n.choice,onChange:()=>this.choose(e,t)})}
      ${T0({name:n.name,value:this.values[n.name],className:n.name,label:n.label,disabled:!r,onInput:e=>this.setValue(n.name,e)})}
      <span class="unit ${n.name}">${n.unit}</span>
    `}isHorizontal(e){return e===`stretch`?this.stretchHorizontal:this.skewHorizontal}choose(e,t){e===`stretch`?this.stretchHorizontal=t:this.skewHorizontal=t}setValue(e,t){this.values={...this.values,[e]:t}}chooseByMnemonic(e){this.choose(e.group,e.horizontal),this.updateComplete.then(()=>this.shadowRoot?.querySelectorAll(`input[name="${e.group}"]`)[+!e.horizontal]?.focus())}async onOk(){if(this.keys.showsMessage)return;for(let e of tb){let t=nb(e,this.values[e.name]);if(t){await this.keys.showMessage(async()=>{await yc(this,t),this.focusField(e.name)});return}}let e=e=>Number(this.values[e]);this.dispatchEvent(new CustomEvent(`close`,{detail:{stretchHorizontal:this.stretchHorizontal,percent:e(this.stretchHorizontal?`stretchHorizontal`:`stretchVertical`),skewHorizontal:this.skewHorizontal,degrees:e(this.skewHorizontal?`skewHorizontal`:`skewVertical`)}}))}focusField(e){let t=this.shadowRoot?.querySelector(`input[name="${e}"]`);t&&!t.disabled&&(t.focus(),t.select())}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};N([b()],ib.prototype,`stretchHorizontal`,void 0),N([b()],ib.prototype,`skewHorizontal`,void 0),N([b()],ib.prototype,`values`,void 0),N([x(`paint-window`)],ib.prototype,`window`,void 0),N([function(e){return(t,n)=>Ct(t,n,{get(){return(this.renderRoot??(wt??=document.createDocumentFragment())).querySelectorAll(e)}})}(`input[type="radio"]`)],ib.prototype,`radios`,void 0),ib=N([v(`paint-dialog-stretch-skew`)],ib);var ab=[8,9,10,11,12,14,16,18,20,22,24,26,28,36,48,72],ob=[`Arial`,`Verdana`,`Tahoma`,`Trebuchet MS`,`Times New Roman`,`Georgia`,`Garamond`,`Courier New`,`Brush Script MT`],sb;async function cb(){return sb||Promise.resolve([...ob])}async function lb(){let e=[];for await(let t of await window.queryLocalFonts())e.push(t.family);return e.filter((t,n)=>e.indexOf(t)===n)}var ub=new Map([[9,6],[10,7],[11,8],[12,9],[13,10],[14,11],[16,13],[20,18],[24,22]]);function db(e){let t=/^\s*(-?)(\d+)/.exec(e),n=t?Number(t[2]):0;if(n===0)return{invalid:!0};let r=Math.min(n,2**53-1);return t?.[1]===`-`?{size:ub.get(r)??1,shown:`-${r}`}:{size:r,shown:String(r)}}function fb(e=document){let t=e.activeElement;for(;t;){if(t.localName===`paint-dialog-text-toolbar`)return!0;t=t.shadowRoot?.activeElement??null}return!1}var pb=new WeakSet;function mb(e){return pb.has(e)}function hb(e,t=window){let n={capture:!0},r=()=>{t.removeEventListener(e,i,n),t.removeEventListener(`pointerdown`,r,n)},i=e=>{pb.add(e),r()};t.addEventListener(e,i,n),t.addEventListener(`pointerdown`,r,n)}var gb=new WeakMap;function B({text:e,element:t}){let n=e?.active?S(t):null;return n?gb.get(n):void 0}function _b(e){return e.composedPath().find(e=>e instanceof HTMLElement&&e.localName===`paint-color-picker`)}var vb=`M0,0h7v1H0zM1,1h3v3H1zM5,1h3v3H5zM1,4h6v1H1zM1,5h3v3H1zM5,5h3v3H5zM0,8h7v1H0z`,yb=`M4,0h5v1H4zM5,1h2v1H5zM4,2h2v2H4zM3,4h2v2H3zM2,6h2v2H2zM0,8h5v1H0z`,bb=`M0,0h3v1H0zM5,0h2v1H5zM1,1h2v4H1zM5,1h2v4H5zM1,5h6v1H1zM2,6h5v1H2zM1,8h6v1H1z`,xb=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.fonts=[],this.active=!1,this.heldOver=!1,this.menuBarActive=e=>{var t;if(e.detail){this.barFromSizeField=this.commitTypedSize()!==void 0;return}let n=e.composedPath()[0];this.barFromSizeField&&((t=n.endingKey)===`Escape`||t&&/^[a-z]$/i.test(t))&&Promise.resolve(this.sizeMessage).then(()=>this.fontList?.focus()),this.barFromSizeField=!1},this.barFromSizeField=!1,this.pressElsewhere=e=>{let t=this.sizeField;if(!t||this.keepsSizeField(e))return;if(t.open&&e.button===2&&_b(e)){this.ignoreRightPress(e,t);return}let n=t.takeText();n!==void 0&&(this.commitSize(n)?e.button===0&&_b(e)&&this.keysAfterColour(e,t):(e.preventDefault(),e.stopImmediatePropagation(),this.pressAfterMessage(e)))},this.fontSizes=ab.map(String)}static get styles(){return o`
      paint-window {
        position: absolute;
        top: 0;
        left: 0;
        width: 343px;
        height: 51px;
      }

      /* The controls lie where they were measured in the window. */
      .content {
        position: relative;
        height: 30px;
      }

      .font-list {
        position: absolute;
        left: 5px;
        top: 6px;
        width: 164px;
        height: 20px;
      }

      .font-sizes {
        position: absolute;
        left: 178px;
        top: 6px;
        width: 72px;
        height: 21px;
      }

      /*
       * The edges are shadows, so that the lower and the right edge cover
       * the corners they share with the upper and the left one.
       */
      .style {
        position: absolute;
        top: 4px;
        width: 23px;
        height: 22px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark);
        background-color: var(--button-face);
      }

      /*
       * Measured in Windows 95 Paint: a button that is on is black at the top
       * and the left, white at the bottom and the right and in the two other
       * corners, grey and silver inside that, and a checker of white and
       * silver within, white where the column and the row in the window add
       * up to an even number. A button held down with the pointer on it has
       * the same edges and is silver within.
       */
      .style.on,
      .style.pressed {
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-darker),
          inset -2px -2px var(--button-face),
          inset 2px 2px var(--button-dark);
        background-image: conic-gradient(
          var(--button-face) 25%,
          var(--button-light) 0 50%,
          var(--button-face) 0 75%,
          var(--button-light) 0
        );
        background-size: 2px 2px;
      }

      .style.pressed {
        background-image: none;
      }

      .italic.on {
        background-position: 1px 0;
      }

      .style svg {
        display: block;
        height: 9px;
        margin: 6px 0 0 7px;
        shape-rendering: crispEdges;
      }

      .style.on svg,
      .style.pressed svg {
        margin: 7px 0 0 8px;
      }

      .style path {
        fill: var(--button-text);
      }

      .bold {
        left: 261px;
      }

      .italic {
        left: 284px;
      }

      .underline {
        left: 307px;
      }
    `}async firstUpdated(e){super.firstUpdated(e),this.placeWindow(),this.stopHearingPresses?.(),this.stopHearingPresses=g1(this,`pointerdown`,this.pressElsewhere,document),this.root=this.getRootNode(),this.root.addEventListener(`menu-bar-active`,this.menuBarActive),this.addEventListener(`close`,()=>{this.commitTypedSize()&&this.releaseKeysAfterSize(),this.drawingContext.text.showToolbar=!1,cg(this.drawingContext),k(this)}),this.addEventListener(`focusin`,()=>this.active=!0),this.renderRoot.addEventListener(`focusin`,()=>B(this.drawingContext)?.takeKeysToFontsWindow()),this.addEventListener(`focusout`,()=>{setTimeout(()=>this.active=this.matches(`:focus-within`)||o0(this.window))}),await this.loadFonts()}disconnectedCallback(){super.disconnectedCallback(),this.stopHearingPresses?.(),this.stopHearingPresses=void 0,this.root?.removeEventListener(`menu-bar-active`,this.menuBarActive),this.window&&(this.drawingContext.text.fontsWindow={...this.window.position}),ma(`fonts`,!1)}updated(e){super.updated(e),e.has(`active`)&&ma(`fonts`,this.active)}focus(){this.updateComplete.then(()=>this.fontList?.focus())}placeWindow(){let{window:e}=this,t=this.drawingContext.text.fontsWindow;e&&t&&(e.position={...t},e.moveWindow())}onKeyDown(e){if(!(e.ctrlKey||e.metaKey||e.altKey)&&e.key!==`Delete`&&e.stopPropagation(),e.key===`Tab`){e.preventDefault();let{fontList:t}=this;(t&&e.composedPath().includes(t)?this.sizeField:this.fontList)?.focus()}else e.key===`Escape`&&(e.preventDefault(),this.discardText(this.takeTypedText()))}discardText(e){let t=e===void 0?void 0:db(e);e!==void 0&&t&&`size`in t&&this.commitSize(e),this.drawingContext.element?.shadowRoot?.querySelector(`paint-text-area`)?.discardTextBox(),t&&!(`size`in t)&&this.showSizeMessage()}activate(e){this.isInField(e)||(e.preventDefault(),this.matches(`:focus-within`)||this.fontList?.focus())}keepFocus(e){this.isInField(e)||e.preventDefault()}isInField(e){return e.composedPath().some(e=>e instanceof HTMLElement&&(e.localName===`paint-combo-box`||e.classList.contains(`style`)))}keepsSizeField(e){let t=e.composedPath(),{fontList:n,window:r}=this;return!!r&&!!n&&t.includes(r)&&!t.includes(n)}commitTypedSize(){let e=this.takeTypedText();return e===void 0?void 0:this.commitSize(e)}takeTypedText(){let e=this.sizeField;return e?.matches(`:focus-within`)?e.takeText():void 0}pressAfterMessage(e){let t=e.composedPath(),[n]=t,r=_b(e);if(e.button===0&&r)this.sizeMessage?.then(()=>r.click());else if(e.button===2&&(e=>t.some(t=>t instanceof Element&&t.localName===e))(`paint-text-area`)){let t=new PointerEvent(e.type,e);this.sizeMessage?.then(()=>n.dispatchEvent(t))}}releaseKeysAfterSize(){B(this.drawingContext)?.releaseKeys()}keysAfterColour(e,t){t.open?(hb(`click`),e.preventDefault(),t.focus()):this.releaseKeysAfterSize()}ignoreRightPress(e,t){e.preventDefault(),t.keepListFor(e),s6(),hb(`contextmenu`)}updateFont(e){this.drawingContext.text.font=e,k(this)}updateSize(e,t){this.drawingContext.text.size=e,this.drawingContext.text.sizeShown=t===String(e)?void 0:t,k(this)}commitSize(e){if(!this.drawingContext.text.active)return!0;if(w(this))return!1;let t=db(e);return`size`in t?(this.typedSize={text:e,size:t.size},this.updateSize(t.size,t.shown),!0):(this.sizeMessage=this.showSizeMessage().then(()=>{this.sizeField?.reset(),B(this.drawingContext)?.selectAllWithoutKeys()}),!1)}async showSizeMessage(){await _c(this,`The font size must be a numeric value.`,`warning`,`Paint`)}getSizeText(){let{size:e,sizeShown:t}=this.drawingContext.text,n=this.typedSize;return n?.size===e?n.text:t??String(e)}press(e,t){e.preventDefault(),e.button===0&&(e.currentTarget.setPointerCapture?.(e.pointerId),this.held=t,this.heldOver=!0,this.sizeField?.matches(`:focus-within`)||this.fontList?.focus())}moveHeld(e){if(this.held){let{left:t,right:n,top:r,bottom:i}=e.currentTarget.getBoundingClientRect(),{clientX:a,clientY:o}=e;this.heldOver=a>=t&&a<n&&o>=r&&o<i}}release(e){this.held===e&&(this.heldOver&&(this.drawingContext.text[e]=!this.drawingContext.text[e],k(this)),this.held=void 0)}render(){if(!this.drawingContext.view.textToolbar)return h``;let{font:e}=this.drawingContext.text;return h`
      <paint-window
        caption="Fonts"
        tool
        close
        ?inactive="${!this.active}"
        @pointerdown="${e=>this.activate(e)}"
        @mousedown="${e=>this.keepFocus(e)}"
      >
        <div class="content" @keydown="${this.onKeyDown}">
          <paint-combo-box
            class="font-list"
            symbol
            .rowHeight="${14}"
            .entries="${this.fonts}"
            .value="${e}"
            @pointerdown="${()=>this.onFontListPress()}"
            @entry-highlight="${e=>this.updateFont(e.detail)}"
            @entry-choose="${e=>this.updateFont(e.detail)}"
          ></paint-combo-box>
          <paint-combo-box
            class="font-sizes"
            editable
            .entries="${this.fontSizes}"
            .value="${this.getSizeText()}"
            @entry-choose="${e=>this.updateSize(Number(e.detail))}"
            @field-commit="${e=>this.commitSize(e.detail)}"
          ></paint-combo-box>
          ${this.renderStyle(`bold`,8,vb)}
          ${this.renderStyle(`italic`,9,yb)}
          ${this.renderStyle(`underline`,7,bb)}
        </div>
      </paint-window>
    `}renderStyle(e,t,n){let r=this.held===e&&this.heldOver;return h`<div
      class="style ${e} ${this.drawingContext.text[e]&&!r?`on`:``} ${r?`pressed`:``}"
      @pointerdown="${t=>this.press(t,e)}"
      @pointermove="${this.moveHeld}"
      @pointerup="${()=>this.release(e)}"
      @pointercancel="${()=>this.held=void 0}"
    >
      <svg viewBox="0 0 ${t} 9" width="${t}" height="9">
        <path d="${n}" />
      </svg>
    </div>`}async onFontListPress(){!sb&&`queryLocalFonts`in window&&(sb=lb(),1)&&await this.loadFonts()}async loadFonts(){let e=await cb().catch(()=>[]);e.length>0&&(this.fonts=[...e].sort((e,t)=>e.localeCompare(t)))}};N([y({type:Object})],xb.prototype,`drawingContext`,void 0),N([b()],xb.prototype,`fonts`,void 0),N([b()],xb.prototype,`active`,void 0),N([b()],xb.prototype,`held`,void 0),N([b()],xb.prototype,`heldOver`,void 0),N([b()],xb.prototype,`typedSize`,void 0),N([x(`paint-window`)],xb.prototype,`window`,void 0),N([x(`paint-combo-box.font-list`)],xb.prototype,`fontList`,void 0),N([x(`paint-combo-box.font-sizes`)],xb.prototype,`sizeField`,void 0),xb=N([v(`paint-dialog-text-toolbar`)],xb);var Sb=class{constructor(){this.pressed=!1,this.forget=()=>{this.pressed=!1}}connect(e,t){this.disconnect(),this.listening={page:e,view:t},e.addEventListener(`pointerdown`,this.forget,{capture:!0}),e.addEventListener(`pointerup`,this.forget),e.addEventListener(`pointercancel`,this.forget),t.addEventListener(`blur`,this.forget)}disconnect(){if(!this.listening)return;let{page:e,view:t}=this.listening;e.removeEventListener(`pointerdown`,this.forget,{capture:!0}),e.removeEventListener(`pointerup`,this.forget),e.removeEventListener(`pointercancel`,this.forget),t.removeEventListener(`blur`,this.forget),this.listening=void 0,this.pressed=!1}press(e){this.pressed=e}release(e){let t=this.pressed;return this.pressed=!1,t&&e}},Cb=class{canExecute({magnifierSize:e}){return e!==1}isChecked({view:e}){return e.thumbnail}execute(e){ll(e,!cl(e)),k(e.element)}},wb=[{caption:`Thumbnail`,helpText:`Shows or hides the thumbnail.`,instance:new Cb}],Tb=class extends _{constructor(...e){super(...e),this.thin=!1,this.dotted=!1}static get styles(){return o`
      :host {
        --width: 3px;
        position: absolute;
        z-index: calc(var(--z-index-dialog) + 1);
        pointer-events: none;
        mix-blend-mode: difference;
      }

      :host([thin]),
      :host([dotted]) {
        --width: 1px;
      }

      div {
        position: absolute;
        /* White on the pixels whose column and row add up to an odd number,
           counted on the page. */
        background: conic-gradient(
            white 25%,
            transparent 0 50%,
            white 0 75%,
            transparent 0
          )
          0 0 / 2px 2px fixed;
      }

      :host([thin]) div {
        background: white;
      }

      /* The same checker, counted from the frame's upper left corner: each
         side is moved back by its own place in that frame. */
      :host([dotted]) div {
        background-attachment: scroll;
        background-position: calc(-1px * var(--x)) calc(-1px * var(--y));
      }

      :host([dotted]) .top,
      :host([dotted]) .left {
        --x: var(--left);
      }

      :host([dotted]) .top {
        --y: var(--top);
      }

      :host([dotted]) .left,
      :host([dotted]) .right {
        --y: calc(var(--top) + 1);
      }

      :host([dotted]) .right {
        --x: calc(var(--left) + var(--box-width) - 1);
      }

      :host([dotted]) .bottom {
        --x: var(--left);
        --y: calc(var(--top) + var(--box-height) - 1);
      }

      .top,
      .bottom {
        left: 0;
        right: 0;
        height: var(--width);
      }

      .top {
        top: 0;
      }

      .bottom {
        bottom: 0;
      }

      .left,
      .right {
        top: var(--width);
        bottom: var(--width);
        width: var(--width);
      }

      .left {
        left: 0;
      }

      .right {
        right: 0;
      }
    `}updated(e){super.updated(e);let{box:t,style:n}=this;n.setProperty(`display`,t?``:`none`),n.setProperty(`left`,`${t?.x??0}px`),n.setProperty(`top`,`${t?.y??0}px`),n.setProperty(`width`,`${t?.width??0}px`),n.setProperty(`height`,`${t?.height??0}px`),n.setProperty(`--left`,`${Math.round(t?.x??0)}`),n.setProperty(`--top`,`${Math.round(t?.y??0)}`),n.setProperty(`--box-width`,`${Math.round(t?.width??0)}`),n.setProperty(`--box-height`,`${Math.round(t?.height??0)}`)}render(){return h`<div class="top"></div>
      <div class="right"></div>
      <div class="bottom"></div>
      <div class="left"></div>`}};N([y({type:Object})],Tb.prototype,`box`,void 0),N([y({type:Boolean,reflect:!0})],Tb.prototype,`thin`,void 0),N([y({type:Boolean,reflect:!0})],Tb.prototype,`dotted`,void 0),Tb=N([v(`paint-bar-outline`)],Tb);var Eb=[`pointermove`,`pointerup`,`pointercancel`,`lostpointercapture`],e8=`rgb(0 128 128)`,t8=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.active=!1,this.size={...nc},this.cursor=``,this.passing=!1,this.fitToPage=()=>{let{window:e}=this;if(!e||this.placeDocked())return;let t=lc(e.position,this.places),{x:n,y:r}=cc({...t,...this.size},ca(this));this.places={own:t,shown:{x:n,y:r}},this.place({x:n,y:r,...this.size})},this.frame=0,this.viewRect=``,this.making=ws,this.face=``,this.colorScheme=globalThis.matchMedia?.(`(prefers-color-scheme: dark)`),this.endPassing=()=>{this.passing=!1,this.pressedHere=!1},this.pressedHere=!1,this.rowPress=new Sb,this.readFace=()=>{this.face=getComputedStyle(this).getPropertyValue(`--button-face`)},this.pressElsewhere=e=>{if(w(this))return;let{window:t}=this,n=e.composedPath(),r=n.some(e=>e instanceof Element&&e.localName===`paint-window-title-menu`);t&&!n.includes(t)&&!r&&(this.active=!1)},this.sizer={getBox:()=>({...this.window?.position??{x:0,y:0},...this.size}),setBox:(e,t)=>{this.place(e),t&&this.keepPlace()}},this.onUndockEvent=e=>{let t=this.undock,{pointerId:n,clientX:r,clientY:i,button:a,buttons:o}=e;if(t?.pointerId!==n||!t)return;let s=u6({type:e.type,button:a,buttons:o,own:!0,cancelled:t.cancelled});if(s===`follow`){let e=to({x:r,y:i},oa(this)),n={x:(e.x-t.press.x)/t.scale,y:(e.y-t.press.y)/t.scale};this.undock={...t,outline:Ss(t.start,n,t.view),moved:t.moved||n.x!==0||n.y!==0}}else s===`place`||s===`place-held`?this.releaseUndock(t,s===`place`):s===`cancel`?this.undock={...t,cancelled:!0}:s===`finish`&&this.endUndock()}}static get styles(){return o`
      paint-window {
        position: absolute;
        top: 0;
        left: 0;
        /* Below the menus, which open over it. */
        z-index: calc(var(--z-index-menu) - 1);
        /*
         * A finger moves the window by its title and sizes it by its frame
         * in every direction, see onPointerDown(): nothing in it scrolls.
         */
        touch-action: none;
      }

      /*
       * Measured in Windows 95 Paint: one silver row below the title bar,
       * then a sunken edge of 2 pixels around the view: grey and black at
       * the top and the left, white and the light edge colour (at True
       * Color) at the bottom and the right, which cover the corners they
       * share with the others.
       */
      .content {
        box-sizing: border-box;
        padding-top: 1px;
      }

      /* Docked, the window has neither the title bar nor the row below it. */
      .content.docked {
        padding-top: 0;
      }

      .edge {
        box-sizing: border-box;
        height: 100%;
        padding: 2px;
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-dark),
          inset -2px -2px var(--button-face-light),
          inset 2px 2px var(--button-darker);
      }

      /* One pixel of the picture on whole pixels of the screen, never blurred. */
      canvas {
        display: block;
        image-rendering: pixelated;
      }
    `}connectedCallback(){super.connectedCallback(),this.stopHearingPresses=g1(this,`pointerdown`,this.pressElsewhere,document),document.addEventListener(`pointerup`,this.endPassing),document.addEventListener(`pointercancel`,this.endPassing),this.rowPress.connect(document,globalThis),this.readFace(),this.colorScheme?.addEventListener(`change`,this.readFace),globalThis.addEventListener(`resize`,this.fitToPage),this.stopHearingArea=da(this,this.fitToPage),this.frame=requestAnimationFrame(()=>this.draw())}disconnectedCallback(){super.disconnectedCallback(),this.undock&&this.endUndock(),this.stopHearingPresses?.(),this.stopHearingPresses=void 0,document.removeEventListener(`pointerup`,this.endPassing),document.removeEventListener(`pointercancel`,this.endPassing),this.rowPress.disconnect(),this.colorScheme?.removeEventListener(`change`,this.readFace),globalThis.removeEventListener(`resize`,this.fitToPage),this.stopHearingArea?.(),cancelAnimationFrame(this.frame),this.keepPlace(),ma(`thumbnail`,!1)}updated(e){super.updated(e),e.has(`active`)&&ma(`thumbnail`,this.active)}firstUpdated(e){if(super.firstUpdated(e),this.placeDocked())return;let t=this.drawingContext.view.thumbnailWindow,n=function(e,t,n){return e?cc(e,n):{x:t.x+ac.x,y:t.y+ac.y,...nc}}(t,this.getPicturePlace(),ca(this));this.places=t?{own:{x:t.x,y:t.y},shown:{x:n.x,y:n.y}}:void 0,this.place(n)}getFrame(){let e=S(this);return(e&&ra(e))??sa}getView(){let e=this.getViewElement(),t=e?.getBoundingClientRect();return{...Ei({x:t?.left??0,y:t?.top??0},this.getFrame()),width:e?.clientWidth??0,height:e?.clientHeight??0}}getViewElement(){return this.drawingContext.element?.shadowRoot?.querySelector(`.scroll-container`)}getPicturePlace(){let{x:e,y:t}=this.getView();return{x:e+3,y:t+3}}getDock(){return this.drawingContext.view.thumbnailDock}placeDocked(){let e=this.getDock();if(e){let t=this.getView();this.makeDocked(e,t),this.place({x:t.x+e.offset.x,y:t.y+e.offset.y,...e.size})}return!!e}makeDocked(e,t){!e.made&&t.width>0&&t.height>0&&(e.size=gs(e.kept,t))}settleDocked(e){let{width:t,height:n}=this.getView();this.making=function(e,t){let n=t.width>0&&t.height>0&&t.width===e.size.width&&t.height===e.size.height?e.frames+1:0;return{size:t,frames:n,settled:n>=Cs}}(this.making,{width:t,height:n}),e.made=this.making.settled}followView(){let e=this.getViewElement(),t=e?.getBoundingClientRect(),n=t?`${t.left} ${t.top} ${e?.clientWidth} ${e?.clientHeight}`:``;n!==this.viewRect&&(this.viewRect=n,this.placeDocked())}onTitleDragStart(e){let{window:t}=this,n=this.getView();if(!t||e.detail.pointerType===`touch`||!ps(e.detail.place,n))return;e.preventDefault(),this.keepPlace();let r=hs(this.size);this.drawingContext.view.thumbnailDock={offset:{x:t.position.x-n.x,y:t.position.y-n.y},size:gs(r,n),kept:r,made:!0},this.active=!1,this.placeDocked(),this.keepPlace()}place({x:e,y:t,width:n,height:r}){this.window&&(this.window.position={x:e,y:t}),this.size={width:n,height:r},this.requestUpdate()}setBox(e,t){this.place(e);let n=this.getDock();n&&t&&(n.offset={x:e.x-t.x,y:e.y-t.y},n.size={width:e.width,height:e.height})}keepPlace(){let e=this.window?.position,{view:t}=this.drawingContext;e&&this.size.width>0&&!t.thumbnailDock&&(t.thumbnailWindow={...lc(e,this.places),...this.size}),il(t)}draw(){this.frame=requestAnimationFrame(()=>this.draw());let e=this.getDock();e&&(this.followView(),e.made||this.settleDocked(e));let{view:t}=this,n=t?.getContext(`2d`),{canvas:r,previewCanvas:i}=this.drawingContext;if(!t||!n||!r)return;let{source:a,target:o}=function(e,t,n){let[r,i,a]=sc(e.x,t.width,n.width),[o,s,c]=sc(e.y,t.height,n.height);return{source:{x:r,y:o,width:a,height:c},target:{x:i,y:s}}}(Ts(this.drawingContext),{width:r.width,height:r.height},{width:t.width,height:t.height});n.fillStyle=this.getDock()?e8:this.face,n.fillRect(0,0,t.width,t.height);let s=function(e){let{tool:t,selection:n}=e;return!n?.showsCopy&&!(t===x_&&f_(e)&&!n)}(this.drawingContext)?[r,i]:[r];for(let e of s)e&&n.drawImage(e,a.x,a.y,a.width,a.height,o.x,o.y,a.width,a.height)}hide(){ll(this.drawingContext,!1),k(this)}getPointInWindow({clientX:e,clientY:t}){let n=this.window?.getBoundingClientRect();return{x:e-(n?.left??0),y:t-(n?.top??0)}}onPointerDown(e){let t=!!this.getDock();if(this.pressedHere=!0,this.active=!t,this.rowPress.press(e.button===2&&this.isOnRow(e)),e.button!==0){e.stopPropagation();return}let n=this.getPointInWindow(e);if(!t){let t=uc(n,this.size);t&&this.takeFrame(e,t);return}let{does:r,handle:i}=bs(n,this.size);r===`undock`?this.pressDocked(e):i?this.takeFrame(e,i):e.preventDefault()}takeFrame(e,t){this.window&&(e.preventDefault(),this.window.setPointerCapture?.(e.pointerId),this.resize={handle:t,start:{x:e.clientX,y:e.clientY},box:{...this.window.position,...this.size},view:this.getDock()?this.getView():void 0})}getHandle(e){return this.getDock()?bs(e,this.size).handle:uc(e,this.size)}pressDocked(e){if(e.preventDefault(),e.pointerType===`touch`||!this.window||this.undock)return;let t=this.getView(),n={...this.window.position,...this.size};this.undock={pointerId:e.pointerId,press:{x:e.clientX,y:e.clientY},start:n,view:t,scale:this.getFrame().scale,outline:Ss(n,{x:0,y:0},t),moved:!1,cancelled:!1};try{this.window.setPointerCapture(e.pointerId)}catch{}for(let e of Eb)globalThis.addEventListener(e,this.onUndockEvent,!0)}releaseUndock(e,t){!e.cancelled&&e.outline.floats&&this.float(e.outline.box),t?this.endUndock():this.undock={...e,cancelled:!0}}endUndock(){for(let e of Eb)globalThis.removeEventListener(e,this.onUndockEvent,!0);let e=this.undock?.pointerId;this.undock=void 0,e!==void 0&&this.window?.hasPointerCapture?.(e)&&this.window.releasePointerCapture(e),C6()}float(e){this.drawingContext.view.thumbnailDock=void 0;let t=cc(e,ca(this));this.places={own:{x:e.x,y:e.y},shown:t},this.place(t),this.keepPlace()}passThrough(e){e.buttons!==0&&this.getDock()&&!this.pressedHere&&(this.passing=!0)}onPointerMove(e){let{resize:t}=this;if(t){let n={x:e.clientX-t.start.x,y:e.clientY-t.start.y};this.setBox(t.view?function(e,t,n,r){let i=cs(e,{horizontal:t.horizontal===`right`?`right`:`middle`,vertical:t.vertical===`bottom`?`bottom`:`middle`},n,ms);return{...i,...gs(i,r)}}(t.box,t.handle,n,t.view):dc(t.box,t.handle,n),t.view);return}this.passThrough(e);let n=this.getHandle(this.getPointInWindow(e));this.cursor=n?Ta(n):``}endResize(){this.resize&&(this.resize=void 0,this.keepPlace())}onPointerUp(e){this.endResize();let t=e.button===2&&this.isOnRow(e);this.rowPress.release(t)&&this.window?.openTitleMenuAt({x:e.clientX,y:e.clientY})}isOnRow(e){let t=e.composedPath(),n=this.renderRoot.querySelector(`.content`),{edge:r}=this;return!this.getDock()&&!!n&&!!r&&t.includes(n)&&!t.includes(r)}onContextMenu(e){e.preventDefault();let{edge:t}=this;if(this.undock||!t||!e.composedPath().includes(t))return;let n={x:e.clientX,y:e.clientY},{x:r,y:i,width:a,height:o}=t.getBoundingClientRect();(this.getDock()||function(e,t){let n=(e,t,n)=>e>=t+fc&&e<t+n-fc;return n(e.x,t.x,t.width)&&n(e.y,t.y,t.height)}(n,{x:r,y:i,width:a,height:o}))&&(this.menuPosition=n)}getClip(){let e=this.window?.position;if(!e||!this.getDock())return;let{top:t,right:n,bottom:r,left:i}=function(e,t){let n=e=>Math.max(0,e);return{top:n(t.y-e.y),right:n(e.x+e.width-(t.x+t.width)),bottom:n(e.y+e.height-(t.y+t.height)),left:n(t.x-e.x)}}({...e,...this.size},this.getView());return`inset(${t}px ${n}px ${r}px ${i}px)`}render(){let{width:e,height:t}=this.size,n=!!this.getDock(),r=oc(this.size,n),i=this.window?.position;return h`
      <paint-window
        caption="Thumbnail"
        tool
        sizable
        close
        ?untitled="${n}"
        ?inactive="${!this.active}"
        .sizer="${this.sizer}"
        style="${E({transform:i&&`translate(${i.x}px, ${i.y}px)`,width:`${e}px`,height:`${t}px`,cursor:this.cursor,"clip-path":this.getClip(),"pointer-events":this.passing?`none`:void 0})}"
        @title-drag-start="${this.onTitleDragStart}"
        @title-drag-end="${this.keepPlace}"
        @pointerdown="${{handleEvent:e=>this.onPointerDown(e),capture:!0}}"
        @pointermove="${this.onPointerMove}"
        @pointerup="${this.onPointerUp}"
        @lostpointercapture="${this.endResize}"
        @contextmenu="${this.onContextMenu}"
        @close="${this.hide}"
      >
        <div
          class="content ${n?`docked`:``}"
          style="${E({width:`${r.width+4}px`,height:`${r.height+(n?4:5)}px`})}"
        >
          <div class="edge">
            <canvas width="${r.width}" height="${r.height}"></canvas>
          </div>
        </div>
      </paint-window>
      <paint-context-menu
        label="Thumbnail"
        .entries="${wb}"
        .drawingContext="${this.drawingContext}"
        .position="${this.menuPosition}"
        @close-context-menu="${()=>this.menuPosition=void 0}"
      ></paint-context-menu>
      ${this.undock?.moved&&!this.undock.cancelled?h`<paint-bar-outline
              dotted
              .box="${this.undock.outline.box}"
            ></paint-bar-outline>`:``}
    `}};N([y({type:Object})],t8.prototype,`drawingContext`,void 0),N([b()],t8.prototype,`active`,void 0),N([b()],t8.prototype,`size`,void 0),N([b()],t8.prototype,`cursor`,void 0),N([b()],t8.prototype,`menuPosition`,void 0),N([x(`paint-window`)],t8.prototype,`window`,void 0),N([x(`canvas`)],t8.prototype,`view`,void 0),N([x(`.edge`)],t8.prototype,`edge`,void 0),N([b()],t8.prototype,`passing`,void 0),N([b()],t8.prototype,`undock`,void 0),t8=N([v(`paint-dialog-thumbnail`)],t8);var n8=rt`<svg
  width="16"
  height="15"
  viewBox="0 0 16 15"
  aria-hidden="true"
>
  <path
    fill="#000000"
    d="M7 0h2v1h-2zM5 1h2v1h-2zM9 1h1v1h-1zM3 2h2v1h-2zM10 2h1v1h-1zM1 3h2v1h-2zM11 3h1v1h-1zM0 4h1v1h-1zM12 4h1v1h-1zM0 5h1v1h-1zM13 5h1v1h-1zM0 6h1v1h-1zM14 6h1v1h-1zM0 7h1v1h-1zM14 7h2v1h-2zM0 8h1v1h-1zM12 8h2v1h-2zM1 9h1v1h-1zM10 9h2v1h-2zM2 10h1v1h-1zM8 10h2v1h-2zM14 10h2v1h-2zM3 11h1v1h-1zM7 11h1v1h-1zM13 11h2v1h-2zM4 12h1v1h-1zM7 12h1v1h-1zM11 12h2v1h-2zM5 13h1v1h-1zM7 13h1v1h-1zM9 13h2v1h-2zM6 14h3v1h-3z"
  />
  <path
    fill="#800080"
    d="M7 1h2v1h-2zM5 2h5v1h-5zM3 3h8v1h-8zM2 4h10v1h-10zM1 5h1v1h-1zM3 5h10v1h-10zM1 6h2v1h-2zM4 6h10v1h-10zM1 7h3v1h-3zM5 7h9v1h-9zM1 8h4v1h-4zM6 8h6v1h-6zM2 9h4v1h-4zM7 9h3v1h-3zM3 10h4v1h-4zM4 11h3v1h-3zM5 12h2v1h-2zM6 13h1v1h-1z"
  />
  <path
    fill="#c0c0c0"
    d="M1 4h1v1h-1zM2 5h1v1h-1zM3 6h1v1h-1zM4 7h1v1h-1zM5 8h1v1h-1zM6 9h1v1h-1zM7 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM10 11h1v1h-1zM12 11h1v1h-1zM9 12h1v1h-1z"
  />
  <path
    fill="#808080"
    d="M14 8h1v1h-1zM12 9h1v1h-1zM14 9h1v1h-1zM10 10h1v1h-1zM8 11h1v1h-1zM8 13h1v1h-1z"
  />
  <path
    fill="#ffffff"
    d="M13 9h1v1h-1zM12 10h1v1h-1zM9 11h1v1h-1zM11 11h1v1h-1zM8 12h1v1h-1zM10 12h1v1h-1z"
  />
</svg>`,r8=rt`<svg
  width="16"
  height="16"
  viewBox="0 0 16 16"
  aria-hidden="true"
>
  <path
    fill="#808080"
    d="M3 0h1v1h-1zM2 1h1v1h-1zM4 1h1v1h-1zM5 2h1v1h-1zM10 2h3v1h-3zM5 3h1v1h-1zM8 3h2v1h-2zM12 3h1v1h-1zM6 4h2v1h-2zM12 4h1v1h-1zM12 5h1v1h-1zM12 6h1v1h-1zM12 7h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM12 10h1v1h-1zM9 11h1v1h-1zM9 12h1v1h-1z"
  />
  <path
    fill="#c0c0c0"
    d="M3 1h1v1h-1zM4 2h1v1h-1zM5 4h1v1h-1zM7 5h1v1h-1zM7 6h1v1h-1zM7 7h1v1h-1zM7 8h1v1h-1zM7 9h1v1h-1zM7 10h1v1h-1zM7 11h1v1h-1zM10 12h2v1h-2z"
  />
  <path
    fill="#000000"
    d="M1 2h1v1h-1zM1 3h1v1h-1zM1 4h1v1h-1zM13 4h2v1h-2zM1 5h1v1h-1zM6 5h1v1h-1zM15 5h1v1h-1zM1 6h1v1h-1zM6 6h1v1h-1zM15 6h1v1h-1zM1 7h1v1h-1zM6 7h1v1h-1zM15 7h1v1h-1zM1 8h1v1h-1zM6 8h1v1h-1zM15 8h1v1h-1zM1 9h1v1h-1zM6 9h1v1h-1zM15 9h1v1h-1zM1 10h1v1h-1zM6 10h1v1h-1zM15 10h1v1h-1zM2 11h1v1h-1zM6 11h1v1h-1zM10 11h3v1h-3zM15 11h1v1h-1zM3 12h1v1h-1zM6 12h3v1h-3zM15 12h1v1h-1zM3 13h1v1h-1zM5 13h2v1h-2zM15 13h1v1h-1zM3 14h1v1h-1zM7 14h9v1h-9zM4 15h3v1h-3z"
  />
  <path
    fill="#800080"
    d="M2 2h1v1h-1zM2 3h1v1h-1zM2 4h1v1h-1zM2 5h1v1h-1zM14 5h1v1h-1zM2 6h1v1h-1zM14 6h1v1h-1zM2 7h1v1h-1zM14 7h1v1h-1zM2 8h1v1h-1zM14 8h1v1h-1zM2 9h1v1h-1zM14 9h1v1h-1zM2 10h2v1h-2zM14 10h1v1h-1zM3 11h2v1h-2zM14 11h1v1h-1zM4 12h1v1h-1zM14 12h1v1h-1zM4 13h1v1h-1zM7 13h8v1h-8zM4 14h3v1h-3z"
  />
  <path
    fill="#ffffff"
    d="M3 2h1v1h-1zM3 3h2v1h-2zM10 3h2v1h-2zM3 4h2v1h-2zM8 4h3v1h-3zM3 5h3v1h-3zM8 5h1v1h-1zM10 5h2v1h-2zM13 5h1v1h-1zM3 6h3v1h-3zM8 6h3v1h-3zM13 6h1v1h-1zM3 7h3v1h-3zM8 7h1v1h-1zM10 7h2v1h-2zM13 7h1v1h-1zM3 8h3v1h-3zM8 8h3v1h-3zM13 8h1v1h-1zM3 9h3v1h-3zM8 9h1v1h-1zM10 9h2v1h-2zM13 9h1v1h-1zM4 10h2v1h-2zM8 10h3v1h-3zM13 10h1v1h-1zM5 11h1v1h-1zM8 11h1v1h-1zM13 11h1v1h-1zM5 12h1v1h-1zM12 12h2v1h-2z"
  />
  <path
    fill="#ffff00"
    d="M11 4h1v1h-1zM9 5h1v1h-1zM11 6h1v1h-1zM9 7h1v1h-1zM11 8h1v1h-1zM9 9h1v1h-1zM11 10h1v1h-1z"
  />
</svg>`,i8=rt`<svg
  width="16"
  height="15"
  viewBox="0 0 16 15"
  aria-hidden="true"
>
  <path
    fill="#808080"
    d="M0 0h10v1h-10zM0 1h1v1h-1zM9 1h2v1h-2zM0 2h1v1h-1zM0 3h1v1h-1zM0 4h1v1h-1zM0 5h1v1h-1zM0 6h1v1h-1zM0 7h1v1h-1zM0 8h1v1h-1zM0 9h1v1h-1zM0 10h1v1h-1zM0 11h1v1h-1zM0 12h1v1h-1zM0 13h1v1h-1z"
  />
  <path
    fill="#ffffff"
    d="M1 1h3v1h-3zM5 1h3v1h-3zM1 2h1v1h-1zM3 2h3v1h-3zM7 2h2v1h-2zM1 3h3v1h-3zM9 3h1v1h-1zM1 4h1v1h-1zM5 4h1v1h-1zM9 4h1v1h-1zM1 5h2v1h-2zM5 5h2v1h-2zM9 5h1v1h-1zM1 6h1v1h-1zM3 6h3v1h-3zM9 6h1v1h-1zM1 7h3v1h-3zM5 7h1v1h-1zM9 7h1v1h-1zM1 8h1v1h-1zM3 8h2v1h-2zM7 8h3v1h-3zM1 9h3v1h-3zM5 9h3v1h-3zM9 9h1v1h-1zM1 10h1v1h-1zM3 10h2v1h-2zM7 10h3v1h-3zM1 11h3v1h-3zM7 11h1v1h-1zM9 11h1v1h-1zM1 12h1v1h-1zM3 12h3v1h-3zM7 12h3v1h-3z"
  />
  <path
    fill="#ffff00"
    d="M4 1h1v1h-1zM8 1h1v1h-1zM2 2h1v1h-1zM6 2h1v1h-1zM8 3h1v1h-1zM2 4h1v1h-1zM6 4h1v1h-1zM2 6h1v1h-1zM6 6h1v1h-1zM4 7h1v1h-1zM8 7h1v1h-1zM2 8h1v1h-1zM4 9h1v1h-1zM8 9h1v1h-1zM2 10h1v1h-1zM4 11h1v1h-1zM8 11h1v1h-1zM2 12h1v1h-1zM6 12h1v1h-1z"
  />
  <path
    fill="#000000"
    d="M9 2h3v1h-3zM11 3h1v1h-1zM11 4h1v1h-1zM11 5h1v1h-1zM11 6h1v1h-1zM11 7h1v1h-1zM11 8h1v1h-1zM11 9h1v1h-1zM11 10h1v1h-1zM11 11h1v1h-1zM11 12h1v1h-1zM11 13h1v1h-1zM0 14h12v1h-12z"
  />
  <path
    fill="#0000ff"
    d="M4 3h4v1h-4zM3 4h2v1h-2zM7 4h2v1h-2zM3 5h2v1h-2zM7 5h2v1h-2zM7 6h2v1h-2zM6 7h2v1h-2zM5 8h2v1h-2zM5 10h2v1h-2zM5 11h2v1h-2z"
  />
  <path
    fill="#c0c0c0"
    d="M10 3h1v1h-1zM10 4h1v1h-1zM10 5h1v1h-1zM10 6h1v1h-1zM10 7h1v1h-1zM10 8h1v1h-1zM10 9h1v1h-1zM10 10h1v1h-1zM10 11h1v1h-1zM10 12h1v1h-1zM1 13h10v1h-10z"
  />
</svg>`,a8=rt`<svg
  width="16"
  height="16"
  viewBox="0 0 16 16"
  aria-hidden="true"
>
  <path
    fill="#808080"
    d="M2 0h10v1h-10zM2 1h1v1h-1zM11 1h2v1h-2zM2 2h1v1h-1zM2 3h1v1h-1zM2 4h1v1h-1zM2 5h1v1h-1zM2 6h1v1h-1zM2 7h1v1h-1zM2 8h1v1h-1zM2 9h1v1h-1zM2 10h1v1h-1zM2 11h1v1h-1zM2 12h1v1h-1zM2 13h1v1h-1zM2 14h1v1h-1z"
  />
  <path
    fill="#ffffff"
    d="M3 1h3v1h-3zM7 1h3v1h-3zM3 2h1v1h-1zM5 2h3v1h-3zM9 2h2v1h-2zM3 3h3v1h-3zM7 3h3v1h-3zM11 3h1v1h-1zM3 4h1v1h-1zM5 4h1v1h-1zM10 4h2v1h-2zM3 5h2v1h-2zM7 5h2v1h-2zM11 5h1v1h-1zM3 6h1v1h-1zM7 6h1v1h-1zM11 6h1v1h-1zM3 7h3v1h-3zM7 7h2v1h-2zM11 7h1v1h-1zM3 8h1v1h-1zM5 8h3v1h-3zM10 8h2v1h-2zM3 9h3v1h-3zM9 9h1v1h-1zM11 9h1v1h-1zM3 10h1v1h-1zM5 10h3v1h-3zM9 10h3v1h-3zM3 11h3v1h-3zM9 11h1v1h-1zM11 11h1v1h-1zM3 12h1v1h-1zM5 12h2v1h-2zM9 12h3v1h-3zM3 13h3v1h-3zM7 13h3v1h-3zM11 13h1v1h-1z"
  />
  <path
    fill="#ffff00"
    d="M6 1h1v1h-1zM10 1h1v1h-1zM4 2h1v1h-1zM8 2h1v1h-1zM6 3h1v1h-1zM10 3h1v1h-1zM4 4h1v1h-1zM4 6h1v1h-1zM8 6h1v1h-1zM6 7h1v1h-1zM4 8h1v1h-1zM6 9h1v1h-1zM10 9h1v1h-1zM4 10h1v1h-1zM8 10h1v1h-1zM6 11h1v1h-1zM10 11h1v1h-1zM4 12h1v1h-1zM6 13h1v1h-1zM10 13h1v1h-1z"
  />
  <path
    fill="#000000"
    d="M11 2h3v1h-3zM13 3h1v1h-1zM13 4h1v1h-1zM13 5h1v1h-1zM13 6h1v1h-1zM13 7h1v1h-1zM13 8h1v1h-1zM13 9h1v1h-1zM13 10h1v1h-1zM13 11h1v1h-1zM13 12h1v1h-1zM13 13h1v1h-1zM13 14h1v1h-1zM2 15h12v1h-12z"
  />
  <path
    fill="#c0c0c0"
    d="M12 3h1v1h-1zM12 4h1v1h-1zM12 5h1v1h-1zM12 6h1v1h-1zM12 7h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM12 10h1v1h-1zM12 11h1v1h-1zM12 12h1v1h-1zM12 13h1v1h-1zM3 14h10v1h-10z"
  />
  <path
    fill="#0000ff"
    d="M6 4h4v1h-4zM5 5h2v1h-2zM9 5h2v1h-2zM5 6h2v1h-2zM9 6h2v1h-2zM9 7h2v1h-2zM8 8h2v1h-2zM7 9h2v1h-2zM7 11h2v1h-2zM7 12h2v1h-2z"
  />
</svg>`,o8=rt`<svg
  class="icon"
  width="32"
  height="32"
  viewBox="0 0 32 32"
  aria-hidden="true"
>
  <path
    fill="#808080"
    d="M12 0h8v1h-8zM9 1h3v1h-3zM20 1h3v1h-3zM7 2h2v1h-2zM23 2h2v1h-2zM6 3h1v1h-1zM25 3h1v1h-1zM5 4h1v1h-1zM4 5h1v1h-1zM3 6h1v1h-1zM2 7h1v1h-1zM2 8h1v1h-1zM30 8h1v1h-1zM1 9h1v1h-1zM31 9h1v1h-1zM1 10h1v1h-1zM31 10h1v1h-1zM1 11h1v1h-1zM31 11h1v1h-1zM1 12h1v1h-1zM31 12h1v1h-1zM1 13h1v1h-1zM31 13h1v1h-1zM1 14h1v1h-1zM31 14h1v1h-1zM1 15h1v1h-1zM31 15h1v1h-1zM2 16h1v1h-1zM30 16h2v1h-2zM2 17h1v1h-1zM30 17h2v1h-2zM3 18h1v1h-1zM29 18h3v1h-3zM28 19h4v1h-4zM27 20h4v1h-4zM26 21h4v1h-4zM25 22h4v1h-4zM8 23h1v1h-1zM23 23h5v1h-5zM9 24h3v1h-3zM20 24h7v1h-7zM11 25h4v1h-4zM20 25h5v1h-5zM14 26h1v1h-1zM20 26h2v1h-2zM20 27h2v1h-2zM20 28h2v1h-2zM20 29h2v1h-2zM19 30h3v1h-3zM20 31h2v1h-2z"
  />
  <path
    fill="#c0c0c0"
    d="M12 1h1v1h-1zM19 1h1v1h-1zM9 2h1v1h-1zM22 2h1v1h-1zM7 3h1v1h-1zM24 3h1v1h-1zM13 4h1v1h-1zM18 4h1v1h-1zM3 7h1v1h-1zM13 7h1v1h-1zM18 7h1v1h-1zM28 7h1v1h-1zM2 9h1v1h-1zM29 9h1v1h-1zM2 15h1v1h-1zM29 15h1v1h-1zM3 17h1v1h-1zM28 17h1v1h-1zM7 21h1v1h-1zM24 21h1v1h-1zM9 22h1v1h-1zM22 22h1v1h-1zM12 23h1v1h-1zM19 23h1v1h-1zM15 24h1v1h-1z"
  />
  <path
    fill="#ffffff"
    d="M13 1h6v1h-6zM10 2h12v1h-12zM8 3h16v1h-16zM6 4h7v1h-7zM19 4h7v1h-7zM5 5h8v1h-8zM19 5h8v1h-8zM4 6h9v1h-9zM19 6h9v1h-9zM4 7h9v1h-9zM19 7h9v1h-9zM3 8h26v1h-26zM3 9h26v1h-26zM2 10h10v1h-10zM19 10h11v1h-11zM2 11h12v1h-12zM19 11h11v1h-11zM2 12h12v1h-12zM19 12h11v1h-11zM2 13h12v1h-12zM19 13h11v1h-11zM2 14h12v1h-12zM19 14h11v1h-11zM3 15h11v1h-11zM19 15h10v1h-10zM3 16h11v1h-11zM19 16h10v1h-10zM4 17h10v1h-10zM19 17h9v1h-9zM4 18h8v1h-8zM21 18h7v1h-7zM5 19h22v1h-22zM6 20h20v1h-20zM8 21h16v1h-16zM10 22h12v1h-12zM13 23h6v1h-6zM16 24h3v1h-3zM16 25h3v1h-3zM16 26h3v1h-3zM17 27h2v1h-2zM18 28h1v1h-1z"
  />
  <path
    fill="#0000ff"
    d="M14 4h4v1h-4zM13 5h6v1h-6zM13 6h6v1h-6zM14 7h4v1h-4zM12 10h7v1h-7zM14 11h5v1h-5zM14 12h5v1h-5zM14 13h5v1h-5zM14 14h5v1h-5zM14 15h5v1h-5zM14 16h5v1h-5zM14 17h5v1h-5zM12 18h9v1h-9z"
  />
  <path
    fill="#000000"
    d="M26 4h1v1h-1zM27 5h1v1h-1zM28 6h1v1h-1zM29 7h1v1h-1zM29 8h1v1h-1zM30 9h1v1h-1zM30 10h1v1h-1zM30 11h1v1h-1zM30 12h1v1h-1zM30 13h1v1h-1zM30 14h1v1h-1zM30 15h1v1h-1zM29 16h1v1h-1zM29 17h1v1h-1zM28 18h1v1h-1zM4 19h1v1h-1zM27 19h1v1h-1zM5 20h1v1h-1zM26 20h1v1h-1zM6 21h1v1h-1zM25 21h1v1h-1zM7 22h2v1h-2zM23 22h2v1h-2zM9 23h3v1h-3zM20 23h3v1h-3zM12 24h3v1h-3zM19 24h1v1h-1zM15 25h1v1h-1zM19 25h1v1h-1zM15 26h1v1h-1zM19 26h1v1h-1zM16 27h1v1h-1zM19 27h1v1h-1zM17 28h1v1h-1zM19 28h1v1h-1zM18 29h2v1h-2z"
  />
</svg>`,s8=class extends _{constructor(...e){super(...e),this.prompt=``,this.title=``,this.icon=null,this.layout=`ok`,this.closeDisabled=!1,this.previousFocus=null,this.keys=new Ti(this,{cancel:()=>{this.layout!==`yes-no`&&this.onClose(this.layout===`ok`?`ok`:`cancel`)},cancels:()=>this.layout!==`yes-no`,mnemonic:e=>{let t=function(e,t){if(t===`ok`||e.ctrlKey||e.metaKey)return;let n=Et(e);return n?vi[n]:void 0}(e,this.layout);return t&&(()=>this.onClose(t))},titleMenu:s0(this),altWaits:()=>!this.isOverActiveMenuBar()})}static get styles(){return o`
      /*
       * The message box lies in front of everything else, the window of a
       * dialog included: nothing behind it can be pressed while it shows.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      /*
       * Measured in Windows 95 Paint and Windows 95's own message boxes: the
       * text is broken at a fixed width, and the box is as wide as its
       * longest line plus 76 to 80 pixels (the text from 63 pixels right of
       * the frame's left edge, 14 to 17 pixels from the longest line's ink
       * to the frame's right edge), up to 5/8 of the screen: 500 pixels at
       * 800 by 600, the screen the application stands for (five boxes read
       * at screens 640, 800 and 1024 pixels wide, among them two of Paint's
       * own: 306 pixels for one line of 229 and 497 for the question about
       * black and white at 800; the message about a file of the list that
       * is gone is 350 pixels for its longest line of 273, its text at 63
       * and 14 pixels to the right edge, 2 of 2). Here the box takes the
       * width of its text with the same margins, in the page's font, whose
       * lines are a few pixels shorter or longer, up to 500 pixels. Not
       * measured: a text that fills more than four lines.
       */
      paint-window {
        position: absolute;
        top: 0;

        max-width: 500px;
      }

      paint-window .content {
        margin: 11px;
        display: grid;

        grid-template-columns: auto 1fr;
        grid-row-gap: 17px;
        align-items: center;
      }

      paint-window img.icon,
      paint-window svg.icon {
        width: 32px;
        height: 32px;

        margin-right: 17px;

        image-rendering: pixelated;
      }

      /*
       * Measured in Windows 95 Paint, in the help's message: the information
       * icon 11 pixels from the frame's inner edge, the text 60.
       */
      paint-window svg.icon {
        margin-left: -1px;
        margin-right: 18px;
      }

      paint-window .prompt {
        grid-column-start: 2;
        grid-column-end: 3;

        white-space: pre-wrap;
      }

      paint-window .buttons {
        grid-row-start: 2;
        grid-row-end: 3;
        grid-column-start: 1;
        grid-column-end: 3;

        display: flex;
        justify-content: center;
      }

      paint-window .buttons paint-button + paint-button {
        margin-left: 6px;
      }
    `}isOverActiveMenuBar(){return!!S(this)?.shadowRoot?.querySelector(`paint-menu-bar`)?.active}connectedCallback(){super.connectedCallback(),this.previousFocus=br()}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>{this.place?function(e,t,n){let r=rr(e);t&&r&&ir(t,r,{x:r.room.x+n.x,y:r.room.y+n.y},`centred`)}(this,this.window,this.place):_r(this,this.window,this.over),this.shadowRoot?.querySelector(`paint-button`)?.focus()})}onWindowClose(e){e.stopPropagation(),this.closeDisabled||this.onClose()}render(){return h`
      <paint-window
        caption="${this.title}"
        close
        ?closeDisabled="${this.closeDisabled}"
        style="${E(this.width?{width:`${this.width}px`,"max-width":`none`}:{})}"
        role="alertdialog"
        aria-describedby="prompt"
        @close="${this.onWindowClose}"
        @mousedown="${yn}"
      >
        <div class="content">
          ${this.getIcon()}
          <div class="prompt" id="prompt">${this.prompt}</div>
          <div class="buttons">${this.getDialogLayout()}</div>
        </div>
      </paint-window>
    `}getIcon(){return this.icon===`warning`?h` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAElBMVEUAAAAAAAAAgACAgIDAwMD//wCJvpKsAAAAAXRSTlMAQObYZgAAAIxJREFUKJFlj9EJAjAMREN1gXy4gf0vZAGhOoCQ7L+KNpWkZ+6vD+71QrRzJ0yzxz+YA0A3LUCwYTYLGNAwlDgQaDBImr35dkq6Ay1ADsUCKQkworGBFiC5W/mV5yywhoVk7TayPMeBZ0uaZWYCtpB4w7/9SQBIKDgkp9MlHYAWIHR9nplfq2CILvAeH0wjUtKxjmmsAAAAAElFTkSuQmCC"
      />`:this.icon===`question`?h` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAAD1BMVEX///////8AAP/AwMAAAACA2A1yAAAAAXRSTlMAQObYZgAAAIJJREFUeNqtk8EKwyAUBLPu/v83F5LQTacWC8lcPMyoCM/tOZIy1brwnUQg0+3jhIdE9S0UBoNBDI9AsXlB1500OIwY2NdA9Q2MYNQ3gF8HWgSaBKWeQWHAO+C9fRR4wz8Bx6k+9fOJ8s7PmawveUtoHHLKeiaBBkex+l8IiO2bBXkBpqwEhmxT96QAAAAASUVORK5CYII="
      />`:this.icon===`error`?h` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAAD1BMVEUAAAD/AAD///+AAACAgICtm8JGAAAAAXRSTlMAQObYZgAAAKNJREFUeNp1UcENxCAMi0QXMExQJrgqDIDU7D/TKSRQLtX5FRsbEkKkSMz8oQd8ASi8eIJhetLlQnFlcqD8BFZoF5on8mAnULoZ6gkgV8skLbWuKjd31NPV1sejSoZBLxldVAU2IVczoIj36Yb/wivyXCrxWYmNSWxdwnCth/Glhw96C+GT1bCvoZlA9wqILebwVYobiI6bmdvDicSw7f+Qef4FegMs5RkDsM0AAAAASUVORK5CYII="
      />`:this.icon===`information`?o8:h``}getDialogLayout(){if(this.layout===`ok`)return h` <paint-button
        @click="${()=>this.onClose(`ok`)}"
        tabindex="0"
        >OK
      </paint-button>`;let e=h`
      <paint-button @click="${()=>this.onClose(`yes`)}" tabindex="0"
        >${P(`Yes`,`Y`)}
      </paint-button>
      <paint-button @click="${()=>this.onClose(`no`)}" tabindex="0"
        >${P(`No`,`N`)}
      </paint-button>
    `;if(this.layout===`yes-no`)return e;if(this.layout===`yes-no-cancel`)return h`
        ${e}
        <paint-button @click="${()=>this.onClose(`cancel`)}" tabindex="0"
          >Cancel
        </paint-button>
      `;throw Error(`Unsupported Layout.`)}onClose(e){let t=this.previousFocus;this.dispatchEvent(new CustomEvent(`close`,{detail:e})),t instanceof HTMLElement&&t.isConnected&&t.focus()}};N([y({type:String})],s8.prototype,`prompt`,void 0),N([y({type:String})],s8.prototype,`title`,void 0),N([y({type:String})],s8.prototype,`icon`,void 0),N([y({type:String})],s8.prototype,`layout`,void 0),N([y({type:Boolean})],s8.prototype,`closeDisabled`,void 0),N([y({type:Number})],s8.prototype,`width`,void 0),N([y({attribute:!1})],s8.prototype,`over`,void 0),N([y({attribute:!1})],s8.prototype,`place`,void 0),N([x(`paint-window`)],s8.prototype,`window`,void 0),s8=N([v(`paint-dialog-message-box`)],s8);var c8=3;function l8({pointerType:e,button:t}){return e===`mouse`&&t!==0&&t!==2}function u8({pointerType:e,button:t}){return t!==-1&&l8({pointerType:e,button:t})}function d8({pointerType:e,buttons:t}){return(e===`mouse`?t&c8:t)!==0}function f8({pointerType:e,buttons:t},n){return e===`mouse`&&!(t&(n?2:1))}function p8({pointerType:e,button:t,buttons:n}){if(e!==`mouse`||t!==0&&t!==2)return!1;let r=t===0?1:2;return(n&c8)===r&&!!(n&-4)}function m8(e,{isDragging:t,isOnPicture:n}){if(!t&&p8(e))return n?`picture`:`margin`}function h8({pointerType:e,button:t,buttons:n}){return e===`mouse`&&t===2&&!(n&2)&&n!==0}function g8({pointerType:e,button:t,buttons:n}){return e===`mouse`&&t===0&&!(n&1)&&!!(n&2)}function _8({pointerType:e,button:t,buttons:n}){return e===`mouse`&&t===2&&!!(n&2)}var v8={before:2,after:1},y8=class extends _{static get styles(){return o`
      /*
       * Measured in Windows 95 Paint at True Color: the frame's outer line is
       * the light edge colour above and left and black below and right.
       */
      :host {
        border: 1px solid var(--button-face-light);
        border-right-color: var(--button-darker);
        border-bottom-color: var(--button-darker);
        background-color: var(--button-face);
        display: flex;
        position: absolute;
        /*
         * The position moves the window from the cover's left edge, also on
         * a page written from right to left, where it would lie at the right
         * edge and move with its width.
         */
        left: 0;
        z-index: var(--z-index-dialog);
        box-sizing: border-box;
      }

      .wrapper {
        border: 1px solid var(--button-light);
        border-right-color: var(--button-dark);
        border-bottom-color: var(--button-dark);
        padding: 1px;
        flex: 1;
        display: flex;
        flex-direction: column;
      }

      div.title-bar {
        background-color: var(--highlight);
        color: var(--highlight-text);
        height: 18px;
        display: flex;
        font-weight: bold;
        align-items: center;
        box-sizing: border-box;
        padding: 1px 2px;
        margin-bottom: 1px;
        /*
         * A finger on the title moves the window in every direction: the
         * browser does not take its moves to scroll or zoom the page.
         */
        touch-action: none;
      }

      :host([untitled]) div.title-bar {
        display: none;
      }

      :host([inactive]) div.title-bar {
        background-color: var(--button-dark);
        color: var(--button-face);
      }

      /*
       * A tool window. Measured in Windows 95 Paint, in the Fonts window: the
       * title bar is 15 pixels high, the controls lie right below it, and
       * the close button is 13 by 11 pixels, 2 pixels from its top and its
       * end. The lower and the right edge of the frame cover the corners
       * they share with the upper and the left one. The title is bold in the
       * font of the dialogs' titles, in the same size (in the thumbnail
       * window: capitals 9 pixels high, from the bar's fourth row).
       */
      :host([tool]) {
        border: 0;
        padding: 1px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face-light);
      }

      :host([tool]) .wrapper {
        border: 0;
        padding: 2px;
        box-shadow:
          inset -1px -1px var(--button-dark),
          inset 1px 1px var(--button-light);
      }

      :host([tool]) div.title-bar {
        height: 15px;
        padding: 0 2px 0 3px;
        margin-bottom: 0;
      }

      /*
       * A tool window that can be resized. Measured in Windows 95 Paint, in
       * the thumbnail window: its frame is 4 pixels wide, one more silver
       * row and column inside, and the title is cut off where the window is
       * too narrow for it. The windows of the floating tool box and colour
       * box have the same frame.
       */
      :host([tool][sizable]) .wrapper,
      :host([tool][bar]) .wrapper {
        padding: 3px;
        min-width: 0;
      }

      /*
       * A window of its own that can be resized, not a tool window.
       * Measured in Windows 95, on the topic window of Paint's help: its
       * frame is 4 pixels wide, one more silver row and column inside than
       * that of a dialog.
       */
      :host([sizable]:not([tool])) .wrapper {
        padding: 2px;
        min-width: 0;
      }

      /*
       * Measured in Windows 95, on the topic window of Paint's help: made
       * narrower, its title stays whole while the last column of its ink
       * lies at least 59 pixels left of the window's right edge; else it is
       * cut by whole characters and ends in three dots, a space before them
       * kept ("Paint H..." at a width of 141, "Paint ..." at 130, "Pai..."
       * at 113), the icon and the caption buttons staying at every width.
       * The padding puts that bound 3 pixels left of the buttons. Where it
       * cuts depends on the font, which differs from the original's.
       */
      :host([sizable]:not([tool])) span.title {
        min-width: 0;
        padding-right: 3px;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      /* The window's small icon, before its title. */
      ::slotted([slot='icon']) {
        margin-right: 2px;
      }

      :host([tool][sizable]) span.title {
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
      }

      div.title-bar span.title {
        flex: 1;
      }

      paint-window-title-bar-button:last-of-type {
        margin-left: 2px;
      }
    `}constructor(){super(),this.caption=``,this.help=!1,this.close=!1,this.closeDisabled=!1,this.inactive=!1,this.minimize=!1,this.maximize=!1,this.maximized=!1,this.untitled=!1,this.position={x:100,y:50},this.mousePosition=null,this.dragPointerType=``,this.pressPlace=null,this.titleMoved=!1,this.pointerMoveListener=this.onPointerMove.bind(this),this.pointerUpListener=this.onPointerUp.bind(this),document.addEventListener(`pointermove`,this.pointerMoveListener),document.addEventListener(`pointerup`,this.pointerUpListener),document.addEventListener(`pointercancel`,this.pointerUpListener),this.addEventListener(`pointerdown`,e=>this.onTitlePress(e),{capture:!0}),this.addEventListener(`pointerup`,e=>this.onTitleRelease(e),{capture:!0}),this.addEventListener(`pointermove`,e=>this.onTitleRelease(e),{capture:!0}),this.addEventListener(`contextmenu`,e=>{var t;(t=e.composedPath()[0]).tagName===`A`||t.tagName===`INPUT`&&t.type===`text`&&!t.disabled||e.preventDefault()}),this.moveWindow()}render(){return h`
      <div class="wrapper">
        <div
          class="title-bar"
          @pointerdown="${this.onPointerDown}"
          @contextmenu="${e=>e.preventDefault()}"
        >
          <slot name="icon"></slot>
          <span class="title">${this.caption}</span>
          ${this.minimize?h`<paint-window-title-bar-button
                minimize
                @click="${()=>this.dispatchEvent(new CustomEvent(`minimize`))}"
              ></paint-window-title-bar-button>`:``}
          ${this.maximize?h`<paint-window-title-bar-button
                ?maximize="${!this.maximized}"
                ?restore="${this.maximized}"
                @click="${()=>this.dispatchEvent(new CustomEvent(`maximize`))}"
              ></paint-window-title-bar-button>`:``}
          ${this.help?h`<paint-window-title-bar-button
                help
              ></paint-window-title-bar-button>`:``}
          ${this.close?h`<paint-window-title-bar-button
                close
                ?small="${this.hasAttribute(`tool`)}"
                ?disabled="${this.closeDisabled}"
                @click="${this.onClose}"
              ></paint-window-title-bar-button>`:``}
        </div>
        <div class="content">
          <slot></slot>
        </div>
      </div>
    `}connectedCallback(){super.connectedCallback();let e=this.hasAttribute(`modeless`);this.hasAttribute(`help`)&&!e&&function(e){let t=S(e)?.shadowRoot;if(!t)return;let n=document.createElement(`paint-window-help`);n.window=e,t.appendChild(n),p3.push(n)}(this),this.hasAttribute(`tool`)||(e||e0(this,!0),this.hasAttribute(`role`)||this.setAttribute(`role`,`dialog`),this.setAttribute(`aria-modal`,String(!e)))}updated(e){super.updated(e),e.has(`caption`)&&this.hasAttribute(`role`)&&this.setAttribute(`aria-label`,this.caption)}disconnectedCallback(){super.disconnectedCallback(),function(e){let t=p3.findIndex(t=>t.window===e);t>=0&&(p3[t].remove(),p3.splice(t,1))}(this),e0(this,!1),document.removeEventListener(`pointermove`,this.pointerMoveListener),document.removeEventListener(`pointerup`,this.pointerUpListener),document.removeEventListener(`pointercancel`,this.pointerUpListener)}onPointerDown(e){e.button===0&&(this.pressPlace??={...this.position},this.mousePosition={clientX:e.clientX,clientY:e.clientY},this.dragPointerId=e.pointerId,this.dragPointerType=e.pointerType)}endDragByKey(e){return e.key!==`Escape`||!this.mousePosition||!this.pressPlace?!1:(e.preventDefault(),e.stopImmediatePropagation(),this.mousePosition=null,this.titleMoved=!1,this.position={...this.pressPlace},this.pressPlace=null,this.moveWindow(),!0)}dropsKeyOfDrag(e){return!this.mousePosition||e.key===`F1`?!1:(e.preventDefault(),e.stopImmediatePropagation(),!0)}isOnTitle(e){let t=e.composedPath(),n=this.shadowRoot?.querySelector(`div.title-bar`);return!!n&&t.includes(n)&&!t.some(e=>e instanceof Element&&e.localName===`paint-window-title-bar-button`)}onTitlePress(e){e.button===2&&this.isOnTitle(e)&&r0(this)?.pressTitle(this)}onTitleRelease(e){(e.type===`pointerup`?e.button===2:h8(e))&&this.isOnTitle(e)&&r0(this)?.releaseTitle(this,{x:e.clientX,y:e.clientY})}openTitleMenuAt(e){let t=r0(this);t?.pressTitle(this),t?.releaseTitle(this,e)}getPlace(){return this.mover?.getPlace()??{...this.position}}getRestingPlace(){return this.mousePosition&&this.pressPlace?{...this.pressPlace}:this.getPlace()}setPlace(e,t){this.mover?this.mover.setPlace(e,t):(this.position={...e},this.moveWindow())}onPointerMove({clientX:e,clientY:t,pointerId:n}){if(this.mousePosition&&n===this.dragPointerId){if({x:e,y:t}=to({x:e,y:t},oa(this)),!this.titleMoved&&!this.startTitleMove(e,t))return;let n=e-this.mousePosition.clientX,r=t-this.mousePosition.clientY;this.position.x=this.position.x+n,this.position.y=this.position.y+r,this.mousePosition={clientX:e,clientY:t},this.moveWindow()}}startTitleMove(e,t){let n=this.mousePosition;if(!n||!function(e,t){let n=(e,t)=>t-e<-v8.before||t-e>v8.after;return n(e.x,t.x)||n(e.y,t.y)}({x:n.clientX,y:n.clientY},{x:e,y:t}))return!1;let r={x:this.position.x+e-n.clientX,y:this.position.y+t-n.clientY},i=new CustomEvent(`title-drag-start`,{cancelable:!0,detail:{place:r,pointerType:this.dragPointerType}});return this.dispatchEvent(i)?(this.titleMoved=!0,!0):(this.endTitleDrag(!0),!1)}onPointerUp({pointerId:e}){if(e===this.dragPointerId){let e=this.titleMoved;this.mousePosition=null,this.titleMoved=!1,this.dragPointerId=void 0,this.pressPlace=null,e&&this.dispatchEvent(new CustomEvent(`title-drag-end`))}}getTitlePointer(){return this.mousePosition?this.dragPointerId:void 0}endTitleDrag(e){return!this.mousePosition||!this.pressPlace?!1:(e&&(this.position={...this.pressPlace},this.moveWindow()),this.mousePosition=null,this.titleMoved=!1,this.dragPointerId=void 0,this.pressPlace=null,!0)}moveWindow(){this.style.transform=`translate(${this.position.x}px, ${this.position.y}px)`}onClose(){this.closeDisabled||this.dispatchEvent(new CustomEvent(`close`,{bubbles:!0,composed:!0}))}};N([y({type:String})],y8.prototype,`caption`,void 0),N([y({type:Boolean})],y8.prototype,`help`,void 0),N([y({type:Boolean})],y8.prototype,`close`,void 0),N([y({type:Boolean})],y8.prototype,`closeDisabled`,void 0),N([y({type:Boolean,reflect:!0})],y8.prototype,`inactive`,void 0),N([y({type:Boolean})],y8.prototype,`minimize`,void 0),N([y({type:Boolean})],y8.prototype,`maximize`,void 0),N([y({type:Boolean})],y8.prototype,`maximized`,void 0),N([y({type:Boolean,reflect:!0})],y8.prototype,`untitled`,void 0),y8=N([v(`paint-window`)],y8);var b8=`M0,1h2v1h1v1h2V2h1V1h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V7H5V6H3v1H2v1H0V7h1V6h1V5h1V4H2V3H1V2H0V1z`,x8=class extends _{static get styles(){return o`
      /*
       * Measured in Windows 95 Paint, on the question-mark button and the
       * close button of a dialog: a white line above and left, a black one
       * below and right that covers the corners they share, and a grey
       * line inside it below and right; at True Color the line inside the
       * white one, above and left, is the light edge colour, and the grey
       * line covers the corners it shares with it.
       */
      :host {
        box-sizing: border-box;
        width: 16px;
        height: 14px;
        padding: 1px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
        background-color: var(--button-face);
        color: var(--button-text);
      }

      div.wrapper {
        box-sizing: border-box;
        height: 12px;
        border: 1px solid transparent;
        display: flex;
        justify-content: center;
      }

      /*
       * Measured in Windows 95 Paint, on the question-mark button: pushed,
       * it has a black line above and left, a white one below and right
       * that covers the corners they share, and inside them a grey line
       * above and left and one of the light edge colour (at True Color)
       * below and right that covers theirs.
       */
      :host(:active:hover),
      :host([pressed]) {
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-darker),
          inset -2px -2px var(--button-face-light),
          inset 2px 2px var(--button-dark);
      }

      :host(:active:hover) svg,
      :host([pressed]) svg {
        margin: 1px 0 0 1px;
      }

      path {
        fill: currentColor;
      }

      /*
       * Measured in Windows 95 Paint, on the greyed close button of the
       * question about black and white: held, it has the lines it has at
       * rest, corners included.
       */
      :host([disabled]:active:hover) {
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      :host([disabled]:active:hover) svg {
        margin: 0;
      }

      :host([disabled]) path.shadow {
        fill: var(--button-light);
      }

      :host([disabled]) path {
        fill: var(--button-dark);
      }

      /*
       * The edges are shadows, so that the lower and the right edge cover
       * the corners they share with the upper and the left one. Measured in
       * Windows 95 Paint at True Color: at rest, the line inside the white
       * one is the light edge colour, as on the buttons of the dialogs.
       */
      :host([small]),
      :host([small]:active:hover) {
        width: 13px;
        height: 11px;
        padding: 0;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      :host([small]:active:hover) {
        box-shadow:
          inset 1px 1px var(--button-darker),
          inset -1px -1px var(--button-light),
          inset 2px 2px var(--button-dark);
      }

      :host([small]) div.wrapper,
      :host([small]:active:hover) div.wrapper {
        height: 11px;
        border: 0;
        justify-content: flex-start;
      }

      :host([small]) svg,
      :host([small]:active:hover) svg {
        margin: 3px 0 0 3px;
      }

      :host([small]:active:hover) svg {
        margin: 4px 0 0 4px;
      }
    `}constructor(){super(),this.help=!1,this.close=!1,this.minimize=!1,this.maximize=!1,this.restore=!1,this.small=!1,this.disabled=!1,this.pressed=!1,this.addEventListener(`pointerdown`,e=>{e.stopPropagation(),this.disabled&&e.preventDefault()})}render(){return h` <div class="wrapper">${this.getButton()}</div> `}getButton(){if(this.minimize)return h`
        <svg viewBox="0 0 12 10" width="12" height="10">
          <path d="M2,7h6v2H2V7z" />
        </svg>
      `;if(this.maximize)return h`
        <svg viewBox="0 0 12 10" width="12" height="10">
          <path d="M1,0h9v9H1V0zM2,2v6h7V2H2z" />
        </svg>
      `;if(this.restore)return h`
        <svg viewBox="0 0 12 10" width="12" height="10">
          <path d="M3,0h6v6H7V5h1V2H4v1H3V0zM1,3h6v6H1V3zM2,5v3h4V5H2z" />
        </svg>
      `;if(this.help)return h`
        <svg viewBox="0 0 6 9" width="6" height="9">
          <path d="M0,1h1V0h4v1h1v2H5v1H4v2H2V4h1V3h1V1H2v2H0V1z" />
          <path d="M2,7h2v2H2V7z" />
        </svg>
      `;if(this.close&&this.small)return h`
        <svg viewBox="0 0 6 5" width="6" height="5">
          <path
            d="M0,0h2v1h2V0h2v1H5v1H4v1h1v1h1v1H4V4H2v1H0V4h1V3h1V2H1V1H0V0z"
          />
        </svg>
      `;if(this.close&&this.disabled)return h`
        <svg viewBox="0 0 9 10" width="9" height="10">
          <path class="shadow" transform="translate(1 1)" d="${b8}" />
          <path d="${b8}" />
        </svg>
      `;if(this.close)return h`
        <svg viewBox="0 0 8 9" width="8" height="9">
          <path d="${b8}" />
        </svg>
      `}};N([y({type:Boolean})],x8.prototype,`help`,void 0),N([y({type:Boolean})],x8.prototype,`close`,void 0),N([y({type:Boolean})],x8.prototype,`minimize`,void 0),N([y({type:Boolean})],x8.prototype,`maximize`,void 0),N([y({type:Boolean})],x8.prototype,`restore`,void 0),N([y({type:Boolean,reflect:!0})],x8.prototype,`small`,void 0),N([y({type:Boolean,reflect:!0})],x8.prototype,`disabled`,void 0),N([y({type:Boolean,reflect:!0})],x8.prototype,`pressed`,void 0),x8=N([v(`paint-window-title-bar-button`)],x8);var S8=typeof navigator<`u`&&navigator.userAgent.toLowerCase().indexOf(`firefox`)>0;function C8(e,t,n,r){e.addEventListener?e.addEventListener(t,n,r):e.attachEvent&&e.attachEvent(`on${t}`,n)}function w8(e,t,n,r){e&&(e.removeEventListener?e.removeEventListener(t,n,r):e.detachEvent&&e.detachEvent(`on${t}`,n))}function T8(e,t){let n=t.slice(0,t.length-1),r=[];for(let t=0;t<n.length;t++)r.push(e[n[t].toLowerCase()]);return r}function E8(e){typeof e!=`string`&&(e=``),e=e.replace(/\s/g,``);let t=e.split(`,`),n=t.lastIndexOf(``);for(;n>=0;)t[n-1]+=`,`,t.splice(n,1),n=t.lastIndexOf(``);return t}var ex={backspace:8,"⌫":8,tab:9,clear:12,enter:13,"↩":13,return:13,esc:27,escape:27,space:32,left:37,up:38,right:39,down:40,arrowup:38,arrowdown:40,arrowleft:37,arrowright:39,del:46,delete:46,ins:45,insert:45,home:36,end:35,pageup:33,pagedown:34,capslock:20,num_0:96,num_1:97,num_2:98,num_3:99,num_4:100,num_5:101,num_6:102,num_7:103,num_8:104,num_9:105,num_multiply:106,num_add:107,num_enter:108,num_subtract:109,num_decimal:110,num_divide:111,"⇪":20,",":188,".":190,"/":191,"`":192,"-":S8?173:189,"=":S8?61:187,"+":S8?61:187,";":S8?59:186,"'":222,"{":219,"}":221,"[":219,"]":221,"\\":220},V={"⇧":16,shift:16,"⌥":18,alt:18,option:18,"⌃":17,ctrl:17,control:17,"⌘":91,cmd:91,meta:91,command:91},tx={16:`shiftKey`,18:`altKey`,17:`ctrlKey`,91:`metaKey`,shiftKey:16,ctrlKey:17,altKey:18,metaKey:91},H={16:!1,18:!1,17:!1,91:!1},U={};for(let e=1;e<20;e++)ex[`f${e}`]=111+e;var W=[],nx=new Map,rx=new WeakMap,ix=null,ax=null,ox=null,sx=`all`,cx=new Map,lx=e=>ex[e.toLowerCase()]||V[e.toLowerCase()]||e.toUpperCase().charCodeAt(0),ux=e=>{sx=e||`all`},dx=()=>sx||`all`,fx=()=>W.slice(0),px=()=>W.map(e=>(e=>Object.keys(ex).find(t=>ex[t]===e))(e)||(e=>Object.keys(V).find(t=>V[t]===e))(e)||String.fromCharCode(e)),mx=()=>{let e=[];return Object.keys(U).forEach(t=>{U[t].forEach(({key:t,scope:n,mods:r,shortcut:i,splitKey:a})=>{e.push({scope:n,shortcut:i,mods:r,keys:t.split(a).map(e=>lx(e))})})}),e},hx=e=>{let t=e.composedPath&&e.composedPath()[0]||e.target||e.srcElement,{tagName:n}=t,r=!0,i=n===`INPUT`&&![`checkbox`,`radio`,`range`,`button`,`file`,`reset`,`submit`,`color`].includes(t.type);return(t.isContentEditable||(i||n===`TEXTAREA`||n===`SELECT`)&&!t.readOnly)&&(r=!1),r},gx=e=>(typeof e==`string`&&(e=lx(e)),W.indexOf(e)!==-1),_x=(e,t)=>{let n,r;e||=dx();for(let t in U)if(Object.prototype.hasOwnProperty.call(U,t))for(n=U[t],r=0;r<n.length;)n[r].scope===e?n.splice(r,1).forEach(({element:e})=>Tx(e)):r++;dx()===e&&ux(t||`all`)};function vx(){nx.clear()}function yx(e){let t=rx.get(e);if(t!==void 0)return t;let n=e.code,r=n?nx.get(n):void 0,i=r===void 0?function(e,t,n){let r=e.keyCode||e.which||e.charCode;if(r&&e.code&&/^Numpad/.test(e.code))return e.code===`NumpadEnter`&&`num_enter`in t?t.num_enter:r;if(e.key){let i=e.key.toLowerCase(),a=i===`+`&&r>=48&&r<=57;if(i in t&&!a)return t[i];if(i in n)return n[i];if(/^[0-9]$/.test(e.key))return e.key.charCodeAt(0);if(/^[a-z]$/i.test(e.key))return e.key.toUpperCase().charCodeAt(0)}return e.code&&/^Key[A-Z]$/.test(e.code)&&(r=e.code.charCodeAt(3)),r}(e,ex,V):r;return rx.set(e,i),i}function bx(e){let t=yx(e);e.key&&e.key.toLowerCase()===`capslock`&&(t=lx(e.key));let n=W.indexOf(t);if(n>=0&&W.splice(n,1),e.key&&e.key.toLowerCase()===`meta`?(W.splice(0,W.length),vx()):e.code&&nx.delete(e.code),(t===93||t===224)&&(t=91),t in H){H[t]=!1;for(let e in V)V[e]===t&&(G[e]=!1)}}var xx=(e,...t)=>{if(e===void 0)Object.keys(U).forEach(e=>{Array.isArray(U[e])&&U[e].forEach(e=>Sx(e)),delete U[e]}),Tx(null);else if(Array.isArray(e))e.forEach(e=>{e.key&&Sx(e)});else if(typeof e==`object`)e.key&&Sx(e);else if(typeof e==`string`){let[n,r]=t;typeof n==`function`&&(r=n,n=``),Sx({key:e,scope:n,method:r,splitKey:`+`})}},Sx=({key:e,scope:t,method:n,splitKey:r=`+`})=>{E8(e).forEach(e=>{let i=e.split(r),a=i[i.length-1],o=a===`*`?`*`:lx(a);if(!U[o])return;t||=dx();let s=i.map(lx),c=[];U[o]=U[o].filter(e=>{let r=(!n||e.method===n)&&e.scope===t&&function(e,t){let n=e.length>=t.length?e:t,r=e.length>=t.length?t:e,i=!0;for(let e=0;e<n.length;e++)r.indexOf(n[e])===-1&&(i=!1);return i}(e.key.split(e.splitKey).map(lx),s);return r&&c.push(e.element),!r}),c.forEach(e=>Tx(e))})};function Cx(e,t,n,r,i,a){if(t.element!==r)return;let o,s=t.mods.length===0&&t.key.split(t.splitKey).length===1&&lx(t.key)in H;if(t.scope===n||t.scope===`all`){o=t.mods.length>0;for(let e in a)Object.prototype.hasOwnProperty.call(a,e)&&(!a[e]&&t.mods.indexOf(+e)>-1||a[e]&&t.mods.indexOf(+e)===-1)&&(o=!1);(t.mods.length===0&&(s||!a[16]&&!a[18]&&!a[17]&&!a[91])||o||t.shortcut===`*`)&&(t.keys=[],t.keys=t.keys.concat(i),t.method(e,t)===!1&&(e.preventDefault?e.preventDefault():e.returnValue=!1,e.stopPropagation&&e.stopPropagation(),e.cancelBubble&&=!0))}}function wx(e,t){let n=U[`*`],r=yx(e);if(e.key&&e.key.toLowerCase()===`capslock`||!(G.filter||hx).call(this,e))return;if((r===93||r===224)&&(r=91),e.type===`keydown`&&e.code&&r!==229&&!nx.has(e.code)&&nx.set(e.code,r),W.indexOf(r)===-1&&r!==229&&W.push(r),[`metaKey`,`ctrlKey`,`altKey`,`shiftKey`].forEach(t=>{let n=tx[t];e[t]&&W.indexOf(n)===-1?W.push(n):!e[t]&&W.indexOf(n)>-1?W.splice(W.indexOf(n),1):t===`metaKey`&&e[t]&&(W=W.filter(e=>e in tx||e===r))}),r in H){H[r]=!0;for(let t in V)Object.prototype.hasOwnProperty.call(V,t)&&(G[t]=e[tx[V[t]]]);if(!n&&!(r in U))return}for(let t in H)Object.prototype.hasOwnProperty.call(H,t)&&(H[t]=e[tx[t]]);e.getModifierState&&(!e.altKey||e.ctrlKey)&&e.getModifierState(`AltGraph`)&&(W.indexOf(17)===-1&&W.push(17),W.indexOf(18)===-1&&W.push(18),H[17]=!0,H[18]=!0);let i=e.type===`keyup`?W.slice():W,a=H;if(e.type===`keyup`){a={};for(let e in H)Object.prototype.hasOwnProperty.call(H,e)&&(a[e]=H[e])}e.type===`keyup`&&r in H&&(i.indexOf(r)===-1&&i.push(r),a[r]=!0),e.type===`keyup`&&bx(e);let o=dx();if(n)for(let r=0;r<n.length;r++)(e.type===`keydown`&&n[r].keydown||e.type===`keyup`&&n[r].keyup)&&Cx(e,n[r],o,t,i,a);if(!(r in U))return;let s=U[r],c=s.length;for(let n=0;n<c;n++)if((e.type===`keydown`&&s[n].keydown||e.type===`keyup`&&s[n].keyup)&&s[n].key){let r=s[n],{splitKey:c}=r,l=r.key.split(c),u=[];for(let e=0;e<l.length;e++)u.push(lx(l[e]));u.sort().join(``)===i.slice().sort().join(``)&&Cx(e,r,o,t,i,a)}}var G=function e(t,n,r){W=[],vx();let i=E8(t),a=[],o=`all`,s=document,c=0,l=!1,u=!0,d=`+`,f=!1,p=!1;for(r===void 0&&typeof n==`function`&&(r=n),Object.prototype.toString.call(n)===`[object Object]`&&(n.scope&&(o=n.scope),n.element&&(s=n.element),n.keyup&&(l=n.keyup),n.keydown!==void 0&&(u=n.keydown),n.capture!==void 0&&(f=n.capture),typeof n.splitKey==`string`&&(d=n.splitKey),n.single===!0&&(p=!0)),typeof n==`string`&&(o=n),p&&xx({key:t,scope:o,splitKey:d});c<i.length;c++){let e=i[c].split(d);a=[],e.length>1&&(a=T8(V,e));let t=e[e.length-1];(t=t===`*`?`*`:lx(t))in U||(U[t]=[]),U[t].push({keyup:l,keydown:u,scope:o,mods:a,shortcut:i[c],method:r,key:i[c],splitKey:d,element:s})}if(s!==void 0&&typeof window<`u`){if(!cx.has(s)){let e=(e=window.event)=>wx(e,s),t=(e=window.event)=>{wx(e,s),bx(e)};cx.set(s,{keydownListener:e,keyupListenr:t,capture:f}),C8(s,`keydown`,e,f),C8(s,`keyup`,t,f)}if(!ix){let t=t=>{if(t.target===window){W=[],vx();for(let e in H)H[e]=!1;for(let t in V)e[t]=!1}};ix={listener:t,capture:f},C8(window,`focus`,t,f),C8(window,`blur`,t,f)}if(!ax&&typeof document<`u`){let t=()=>{W=[],vx();for(let e in H)H[e]=!1;for(let t in V)e[t]=!1};document.addEventListener(`fullscreenchange`,t),document.addEventListener(`webkitfullscreenchange`,t),ax={fullscreen:t,webkit:t}}ox||(ox=()=>{W=[],vx();for(let e in H)H[e]=!1;for(let t in V)e[t]=!1},C8(window,`afterprint`,ox))}};function Tx(e){let t=Object.values(U).flat(),n=t.findIndex(({element:t})=>t===e);if(t.length<=0||cx.size<=0){if(Array.from(cx.keys()).forEach(e=>{let{keydownListener:t,keyupListenr:n,capture:r}=cx.get(e)||{};t&&n&&(w8(e,`keyup`,n,r),w8(e,`keydown`,t,r),cx.delete(e))}),cx.clear(),Object.keys(U).forEach(e=>delete U[e]),ix){let{listener:e,capture:t}=ix;w8(window,`focus`,e,t),w8(window,`blur`,e,t),ix=null}ax&&typeof document<`u`&&(document.removeEventListener(`fullscreenchange`,ax.fullscreen),document.removeEventListener(`webkitfullscreenchange`,ax.webkit),ax=null),ox&&=(w8(window,`afterprint`,ox),null)}else if(n<0&&e){let{keydownListener:t,keyupListenr:n,capture:r}=cx.get(e)||{};t&&n&&(w8(e,`keyup`,n,r),w8(e,`keydown`,t,r),cx.delete(e))}}var Ex={getPressedKeyString:px,setScope:ux,getScope:dx,deleteScope:_x,getPressedKeyCodes:fx,getAllKeyCodes:mx,isPressed:gx,filter:hx,trigger:function(e,t=`all`){let n=W,r={};for(let e in H)r[e]=H[e];let i={};for(let e in V)i[e]=G[e];let a=Object.values(U).flat(),o=a.find(n=>n.scope===t&&n.shortcut===e)||a.find(e=>e.scope===t&&e.shortcut===`*`),s=e.split(o?o.splitKey:`+`),c=s[s.length-1],l=lx(c),u=/^[a-z]$/i.test(c)?`Key${c.toUpperCase()}`:/^[0-9]$/.test(c)?`Digit${c}`:``;try{W=s.map(lx);for(let e in H)H[e]=W.indexOf(Number(e))!==-1;for(let e in V)G[e]=H[V[e]];Object.keys(U).forEach(n=>{U[n].filter(n=>n.scope===t&&(n.shortcut===e||n.shortcut===`*`)).forEach(e=>{if(e&&typeof e.method==`function`){let t;try{t=document.createEvent(`KeyboardEvent`)}catch{t=document.createEvent(`Event`)}t.initKeyboardEvent?t.initKeyboardEvent(`keydown`,!1,!0,window,c,0,H[17],H[18],H[16],H[91]):t.initEvent(`keydown`,!1,!0),Object.defineProperties(t,{key:{value:c},code:{value:u},keyCode:{value:l},which:{value:l},target:{value:e.element},ctrlKey:{value:H[17]},altKey:{value:H[18]},shiftKey:{value:H[16]},metaKey:{value:H[91]}}),e.keys=W.slice(0),e.method(t,e)}})})}finally{W=n;for(let e in H)H[e]=r[e];for(let e in V)G[e]=i[e]}},unbind:xx,keyMap:ex,modifier:V,modifierMap:tx};for(let e in Ex){let t=e;Object.prototype.hasOwnProperty.call(Ex,t)&&(G[t]=Ex[t])}if(typeof window<`u`){let e=window.hotkeys;G.noConflict=t=>(t&&window.hotkeys===G&&(window.hotkeys=e),G),window.hotkeys=G}var e5=2,t5={NumpadAdd:1,NumpadSubtract:-1},n5={"+":1,"-":-1};function r5(e){return e.ctrlKey||e.altKey||e.metaKey||function(e){let[t]=e.composedPath();return[`INPUT`,`TEXTAREA`,`SELECT`].includes(t?.tagName??``)||t?.isContentEditable===!0}(e)?0:e.code.startsWith(`Numpad`)?e.shiftKey?0:t5[e.code]??0:n5[e.key]??0}function i5(e){e.blackAndWhite=!1,e.palette=[...Tl]}function K(e){let t=O(e),n=t.tool.instance;n?.onFinish?.(t)&&t.history?.commit(n.getStepBox?.())}function a5(e){let t=O(e);t.tool.instance?.onDropAnswer?.(t)}function o5(e){let t=O(e);t.tool.instance?.onCancel?.(t)}var s5=(()=>{if(typeof self>`u`)return!1;if(`top`in self&&self!==top)try{top.window.document._=0}catch{return!1}return`showOpenFilePicker`in self})(),c5=s5?Promise.resolve().then(function(){return p5}):Promise.resolve().then(function(){return v5});async function l5(...e){return(await c5).default(...e)}s5?Promise.resolve().then(function(){return g5}):Promise.resolve().then(function(){return y5});var u5=s5?Promise.resolve().then(function(){return _5}):Promise.resolve().then(function(){return b5});async function d5(...e){return(await u5).default(...e)}var f5=async e=>{let t=await e.getFile();return t.handle=e,t},p5={__proto__:null,default:async(e=[{}])=>{Array.isArray(e)||(e=[e]);let t=[];e.forEach((e,n)=>{t[n]={description:e.description||`Files`,accept:{}},e.mimeTypes?e.mimeTypes.map(r=>{t[n].accept[r]=e.extensions||[]}):t[n].accept[`*/*`]=e.extensions||[]});let n=await window.showOpenFilePicker({id:e[0].id,startIn:e[0].startIn,types:t,multiple:e[0].multiple||!1,excludeAcceptAllOption:e[0].excludeAcceptAllOption||!1}),r=await Promise.all(n.map(f5));return e[0].multiple?r:r[0]}};function m5(e){function t(e){if(Object(e)!==e)return Promise.reject(TypeError(e+` is not an object.`));var t=e.done;return Promise.resolve(e.value).then(function(e){return{value:e,done:t}})}return m5=function(e){this.s=e,this.n=e.next},m5.prototype={s:null,n:null,next:function(){return t(this.n.apply(this.s,arguments))},return:function(e){var n=this.s.return;return n===void 0?Promise.resolve({value:e,done:!0}):t(n.apply(this.s,arguments))},throw:function(e){var n=this.s.return;return n===void 0?Promise.reject(e):t(n.apply(this.s,arguments))}},new m5(e)}var h5=async(e,t,n=e.name,r)=>{let i=[],a=[];var o,s=!1,c=!1;try{for(var l,u=function(e){var t,n,r,i=2;for(typeof Symbol<`u`&&(n=Symbol.asyncIterator,r=Symbol.iterator);i--;){if(n&&(t=e[n])!=null)return t.call(e);if(r&&(t=e[r])!=null)return new m5(t.call(e));n=`@@asyncIterator`,r=`@@iterator`}throw TypeError(`Object is not async iterable`)}(e.values());s=!(l=await u.next()).done;s=!1){let o=l.value,s=`${n}/${o.name}`;o.kind===`file`?a.push(o.getFile().then(t=>(t.directoryHandle=e,t.handle=o,Object.defineProperty(t,"webkitRelativePath",{configurable:!0,enumerable:!0,get:()=>s})))):o.kind!==`directory`||!t||r&&r(o)||i.push(h5(o,t,s,r))}}catch(e){c=!0,o=e}finally{try{s&&u.return!=null&&await u.return()}finally{if(c)throw o}}return[...(await Promise.all(i)).flat(),...await Promise.all(a)]},g5={__proto__:null,default:async(e={})=>{e.recursive=e.recursive||!1,e.mode=e.mode||`read`;let t=await window.showDirectoryPicker({id:e.id,startIn:e.startIn,mode:e.mode});return(await(await t.values()).next()).done?[t]:h5(t,e.recursive,void 0,e.skipDirectory)}},_5={__proto__:null,default:async(e,t=[{}],n=null,r=!1,i=null)=>{Array.isArray(t)||(t=[t]),t[0].fileName=t[0].fileName||`Untitled`;let a=[],o=null;if(e instanceof Blob&&e.type?o=e.type:e.headers&&e.headers.get(`content-type`)&&(o=e.headers.get(`content-type`)),t.forEach((e,t)=>{a[t]={description:e.description||`Files`,accept:{}},e.mimeTypes?(t===0&&o&&e.mimeTypes.push(o),e.mimeTypes.map(n=>{a[t].accept[n]=e.extensions||[]})):o?a[t].accept[o]=e.extensions||[]:a[t].accept[`*/*`]=e.extensions||[]}),n)try{await n.getFile()}catch(e){if(n=null,r)throw e}let s=n||await window.showSaveFilePicker({suggestedName:t[0].fileName,id:t[0].id,startIn:t[0].startIn,types:a,excludeAcceptAllOption:t[0].excludeAcceptAllOption||!1});!n&&i&&i(s);let c=await s.createWritable();return`stream`in e?await e.stream().pipeTo(c):`body`in e?await e.body.pipeTo(c):(await c.write(await e),await c.close()),s}},v5={__proto__:null,default:async(e=[{}])=>(Array.isArray(e)||(e=[e]),new Promise((t,n)=>{let r=document.createElement(`input`);r.type=`file`;let i=[...e.map(e=>e.mimeTypes||[]),...e.map(e=>e.extensions||[])].join();r.multiple=e[0].multiple||!1,r.accept=i||``,r.style.display=`none`,document.body.append(r),r.addEventListener(`cancel`,()=>{r.remove(),n(new DOMException(`The user aborted a request.`,`AbortError`))}),r.addEventListener(`change`,()=>{r.remove(),t(r.multiple?Array.from(r.files):r.files[0])}),`showPicker`in HTMLInputElement.prototype?r.showPicker():r.click()}))},y5={__proto__:null,default:async(e=[{}])=>(Array.isArray(e)||(e=[e]),e[0].recursive=e[0].recursive||!1,new Promise((t,n)=>{let r=document.createElement(`input`);r.type=`file`,r.webkitdirectory=!0,r.style.display=`none`,document.body.append(r),r.addEventListener(`cancel`,()=>{r.remove(),n(new DOMException(`The user aborted a request.`,`AbortError`))}),r.addEventListener(`change`,()=>{r.remove();let n=Array.from(r.files);e[0].recursive?e[0].recursive&&e[0].skipDirectory&&(n=n.filter(t=>t.webkitRelativePath.split(`/`).slice(1,-1).every(t=>!e[0].skipDirectory({name:t,kind:`directory`})))):n=n.filter(e=>e.webkitRelativePath.split(`/`).length===2),t(n)}),`showPicker`in HTMLInputElement.prototype?r.showPicker():r.click()}))},b5={__proto__:null,default:async(e,t={})=>{Array.isArray(t)&&(t=t[0]);let n=document.createElement(`a`),r=e;`body`in e&&(r=await async function(e,t){let n=e.getReader(),r=new ReadableStream({start:e=>async function t(){return n.read().then(({done:n,value:r})=>{if(!n)return e.enqueue(r),t();e.close()})}()}),i=await new Response(r).blob();return n.releaseLock(),new Blob([i],{type:t})}(e.body,e.headers.get(`content-type`))),n.download=t.fileName||`Untitled`,n.href=URL.createObjectURL(await r);let i=()=>{typeof a==`function`&&a()},a=t.legacySetup&&t.legacySetup(i,()=>a(),n);return n.addEventListener(`click`,()=>{setTimeout(()=>URL.revokeObjectURL(n.href),3e4),i()}),n.click(),null}},x5=/\.png$/i,S5=/\.(apng|avif|bmp|dib|gif|ico|jfif|jpe|jpe?g|svg|tiff?|webp)$/i;function C5(e){return x5.test(e)}function w5(e){return C5(e)?e:`${e.replace(S5,``)}.png`}var T5=/\.(bmp|dib)$/i;function E5(e){return T5.test(e)}var e7=40;function t7({width:e,height:t,data:n}){let r=Math.ceil(e*3/4)*4,i=r*t,a=new Uint8Array(54+i),o=new DataView(a.buffer);a.set([66,77]),o.setUint32(2,a.length,!0),o.setUint32(10,54,!0),o.setUint32(14,e7,!0),o.setInt32(18,e,!0),o.setInt32(22,t,!0),o.setUint16(26,1,!0),o.setUint16(28,24,!0),o.setUint32(34,i,!0),o.setInt32(38,3790,!0),o.setInt32(42,3800,!0);for(let i=0;i<t;i++){let o=54+(t-1-i)*r;for(let t=0;t<e;t++){let r=(i*e+t)*4,s=o+t*3;a[s]=n[r+2],a[s+1]=n[r+1],a[s+2]=n[r]}}return a}function n7(e){return new Promise((t,n)=>{e.toBlob(e=>{e?t(e):n(`Blob callback returned null!`)})})}function r7(e){let t=e.ownerDocument.createElement(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);return n?(n.drawImage(e,0,0),async e=>{if(!E5(e))return n7(t);let r=n.getImageData(0,0,t.width,t.height);return new Blob([t7(r)],{type:`image/bmp`})}):()=>Promise.reject(Error(`Canvas context not present.`))}var i7=`paint-recent-files`,a7=`handles`,o7=`list`;async function s7(e){try{let t=await u7(e??globalThis.indexedDB);try{let e=await d7(t.transaction(a7).objectStore(a7).get(o7));return Array.isArray(e)?e.filter(e=>f7(e)):[]}finally{t.close()}}catch{}}async function c7(e,t){try{let n=await u7(t??globalThis.indexedDB);try{let t=n.transaction(a7,`readwrite`);t.objectStore(a7).put([...e],o7),await new Promise((e,n)=>{t.oncomplete=()=>e(),t.onerror=()=>n(l7(t.error)),t.onabort=()=>n(l7(t.error))})}finally{n.close()}}catch{}}function l7(e){return e??Error(`The database did not answer the request.`)}function u7(e){return new Promise((t,n)=>{let r=e.open(i7,1);r.onupgradeneeded=()=>r.result.createObjectStore(a7),r.onsuccess=()=>t(r.result),r.onerror=()=>n(l7(r.error))})}function d7(e){return new Promise((t,n)=>{e.onsuccess=()=>t(e.result),e.onerror=()=>n(l7(e.error))})}function f7(e){return typeof e==`object`&&!!e&&e.kind===`file`&&typeof e.getFile==`function`}var p7=[],m7=Promise.resolve(),h7=new Set,g7=`paint-recent-files`;function _7(e){return C7(async e=>e,!1,e)}function v7(e,t){return typeof e?.isSameEntry==`function`?C7(t=>b7(t,e),!0,t):m7}function y7(e,t){return C7(t=>x7(t,e),!0,t)}async function b7(e,t){return[t,...await x7(e,t)].slice(0,4)}async function x7(e,t){let n=await Promise.all(e.map(e=>T7(e,t)));return e.filter((e,t)=>!n[t])}function S7(e){let t=e.lastIndexOf(`.`);return t>0?e.slice(0,t):e}function C7(e,t,n){return m7=m7.then(async()=>{let r=await function(e){let t=globalThis.navigator?.locks;return t?t.request(g7,e):e()}(async()=>{let r=await e((await s7(n)??p7).slice(0,4));return t&&await c7(r,n),r});await w7(p7,r)||(p7=r,h7.forEach(e=>e()))}).catch(()=>void 0)}async function w7(e,t){return e.length===t.length&&(await Promise.all(e.map((e,n)=>T7(e,t[n])))).every(Boolean)}async function T7(e,t){try{return await e.isSameEntry(t)}catch{return!1}}async function E7(e,t,n){let{document:r}=O(e),{changes:i,generation:a}=r;r.saves??=f1();let{saves:o}=r;o.started++;let s=o.started,c=o.inFlight>0,l;o.inFlight++;try{l=await n(r7(t))}finally{o.inFlight--}return v7(l),r.generation===a?s<o.finished?r.dirty=!0:(o.finished=s,!c&&s===o.started&&r.changes===i&&(r.dirty=!1)):await e9(r,l),l}async function e9(e,t){let{generation:n,handle:r}=e,i;if(t?.isSameEntry&&r){try{i=await t.isSameEntry(r)}catch{return}i&&e.generation===n&&(e.dirty=!0)}}function t9(e,t,{document:n,element:r}){n.handle=e,n.title=t,k(r)}function n9(e,t,n){let{document:r}=n;r.generation=(r.generation??0)+1,r.saves=f1(),r.dirty=!1,t9(e,t,n)}function r9(e,t,n){return e.length>=t+n.length&&n.every((n,r)=>e[t+r]===n)}var i9=[66,77],a9=[255,216,255],o9=[71,73,70,56],s9=[137,80,78,71,13,10,26,10],c9=[82,73,70,70],l9=[87,69,66,80],u9={name:`24-bit Bitmap`,extensions:[`.bmp`,`.dib`],mimeTypes:[`image/bmp`,`image/x-bmp`,`image/x-ms-bmp`],matches:e=>r9(e,0,i9)},d9={name:`JPEG`,extensions:[`.jpg`,`.jpeg`,`.jpe`,`.jfif`],mimeTypes:[`image/jpeg`,`image/jpg`,`image/pjpeg`],matches:e=>r9(e,0,a9)},f9={name:`GIF`,extensions:[`.gif`],mimeTypes:[`image/gif`],matches:e=>r9(e,0,o9)},p9={name:`PNG`,extensions:[`.png`],mimeTypes:[`image/png`,`image/x-png`],matches:e=>r9(e,0,s9)},m9=[u9,d9,f9,p9,{name:`WebP`,extensions:[`.webp`],mimeTypes:[`image/webp`],matches:e=>r9(e,0,c9)&&r9(e,8,l9)}];function h9(e){return m9.find(t=>t.matches(e))}function g9({name:e,mimeTypes:t,extensions:n}){return{description:e,mimeTypes:t.slice(0,1),extensions:[...n]}}var _9=`All Picture Files`;function v9(){return[{description:_9,mimeTypes:m9.flatMap(({mimeTypes:e})=>e),extensions:m9.flatMap(({extensions:e})=>e)},...m9.map(e=>g9(e))]}var y9=class{async execute(e){if(!e.canvas)return;K(e);let{document:t}=e,n=t.generation,r=w5(e.document.title),i=await E7(e,e.canvas,e=>S9(e,r));i&&t.generation===n&&t9(i,i.name,e)}},b9=g9(p9),x9=g9(u9);async function S9(e,t){if(!s5)return d5(await e(t),{fileName:t,...b9});let n;return d5(new Promise(e=>{n=e}),[{fileName:t,...b9},x9],null,!1,r=>n?.(e(r?.name??t)))}var C9=class{async execute(e){K(e);let{canvas:t,document:n}=e,{generation:r,handle:i,title:a}=n;if(!t||!i){await new y9().execute(e);return}let o=!1,s=await E7(e,t,async e=>await i.getFile().then(()=>!0,()=>!1)?d5(await e(i.name),void 0,i,!0):(o=!0,S9(e,w5(a))));o&&s&&n.generation===r&&t9(s,s.name,e)}};function w9(e){let{document:t,element:n,selection:r}=e;return!t.closing&&(t.dirty||!!r?.pixels||!!n?.holdsTypedText)}async function T9(e,t){if(!w9(e))return;let n=await _c(e.element,`Save changes to ${e.document.title}?`,`warning`,`Paint`,`yes-no-cancel`);if(n!==`yes`&&n!==`no`)throw Error(`User cancelled operation.`);n===`yes`&&(t?.(),await new C9().execute(e))}var E9=[137,80,78,71,13,10,26,10],eS=[73,72,68,82];function tS(e,t,n){return n.every((n,r)=>e[t+r]===n)}function nS(e){return`createImageBitmap`in self?createImageBitmap(e):new Promise((t,n)=>{let r=new Image;r.onload=()=>{URL.revokeObjectURL(r.src),t(r)},r.onerror=()=>{URL.revokeObjectURL(r.src),n(Error(`The image cannot be decoded.`))},r.src=URL.createObjectURL(e)})}var rS=class extends Error{constructor(e){super(`The file ${e} is not an image.`),this.name=`UnreadableFileError`}};async function iS(e,t,n){try{if(h9(new Uint8Array(await e.slice(0,12).arrayBuffer())))return await nS(e)}catch{}return aS(e,t,n)}async function aS(e,t,n){throw n?.(),await T(t,`paint-dialog-message-box`,{prompt:function(e){return`${e}
Paint cannot read this file.
This is not a valid bitmap file.`}(e.name),icon:`warning`,title:`Paint`,layout:`ok`,closeDisabled:!0}),new rS(e.name)}async function oS(e,{canvas:t,previewCanvas:n,context:r,element:i},a,o){if(e.size===0){let{width:e,height:i}=Ec();return sS({canvas:t,previewCanvas:n,context:r},e,i,a),!1}let s=new Uint8Array(await e.slice(0,30).arrayBuffer()),c=function(e){if(e.length<24||!tS(e,0,E9)||!tS(e,12,eS))return;let t=new DataView(e.buffer,e.byteOffset,e.length),n=t.getUint32(16),r=t.getUint32(20);return n>0&&r>0?{width:n,height:r}:void 0}(s.subarray(0,24));c&&!Sc(c.width,c.height)&&await cS(i);let l=await iS(e,i,o);Sc(l.width,l.height)||(`close`in l&&l.close(),await cS(i));let{width:u,height:d}=l;return sS({canvas:t,previewCanvas:n,context:r},u,d,a)&&r?.drawImage(l,0,0),function(e){if(e.length<30||e[0]!==66||e[1]!==77)return!1;let t=new DataView(e.buffer,e.byteOffset,e.length);return(t.getUint32(14,!0)===12?t.getUint16(24,!0):t.getUint16(28,!0))===1}(s)}function sS({canvas:e,previewCanvas:t,context:n},r,i,a){return!e||!t||!n?!1:(a?.(),e.width=t.width=r,e.height=t.height=i,n.fillStyle=`white`,n.fillRect(0,0,r,i),!0)}async function cS(e){throw await Cc(e),Error(`The image exceeds the supported bitmap size.`)}async function lS(e,t,n,r=!1){let i=await fS(n,r);if(!i)return!1;let{keepsDrawing:a}=i,o=t?await t.getFile():e,s;try{s=await oS(o,n,()=>o5(n),()=>pS(n,a))}catch(e){if(e instanceof rS)return!1;throw e}n.history?.clear(),n.history?.commit();let c=O(n);return __(c),s?function(e){e.blackAndWhite=!0,e.palette=[...ru],e.colors={...wl}}(c):c.blackAndWhite&&(i5(c),c.colors={...wl}),n9(C5(o.name)||E5(o.name)?t:void 0,o.name,n),v7(t),!0}async function uS(e,t){await dS(`Unable to read from ${e}, it is opened by someone else.`,t,!0)}async function dS(e,t,n=!1){return w9(t)&&!await fS(t,n)?!1:(await vc(t.element,e),!0)}async function fS(e,t){let n=t&&function(e){return O(e).tool.instance?.keepsDrawingOnDrop?.()??!1}(e);n||K(e);try{await T9(e,n?()=>a5(e):void 0)}catch{n&&a5(e);return}return{keepsDrawing:n}}function pS(e,t){let n=w9(e),r=t&&function(e){let t=O(e);return!!t.tool.instance?.onDropUnreadable?.(t)}(e),i=O(e);i.history?.clear(),i.history?.commit(),n9(void 0,d1,i),r&&!n&&i.history?.markChanged()}function mS(e,t){return e.flatMap(e=>{let n=Math.max(e.x,t.x),r=Math.max(e.y,t.y),i=Math.min(e.x+e.width,t.x+t.width),a=Math.min(e.y+e.height,t.y+t.height);if(n>=i||r>=a)return[e];let o=e.x+e.width,s=e.y+e.height;return[{x:e.x,y:e.y,width:e.width,height:r-e.y},{x:e.x,y:a,width:e.width,height:s-a},{x:e.x,y:r,width:n-e.x,height:a-r},{x:i,y:r,width:o-i,height:a-r}].filter(({width:e,height:t})=>e>0&&t>0)})}function hS(e,t){return e.flatMap(e=>{let n=Math.max(e.x,t.x),r=Math.max(e.y,t.y),i=Math.min(e.x+e.width,t.x+t.width)-n,a=Math.min(e.y+e.height,t.y+t.height)-r;return i>0&&a>0?[{x:n,y:r,width:i,height:a}]:[]})}function gS({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}function _S({height:e,width:t,imageData:n},r,i){if(r.height!==e||r.width!==t)return!1;let a=gS(n),o=gS(i);for(let e=0;e<a.length;e++)if(a[e]!==o[e])return!1;return!0}function vS(e,t,n,r=0,i=0){let a=gS(e),o=gS(t),s=Math.min(e.width,r+t.width),c=Math.min(e.height,i+t.height);for(let l of n){let n=Math.min(l.x+l.width,s),u=Math.min(l.y+l.height,c);for(let s=Math.max(l.y,i,0);s<u;s++)for(let c=Math.max(l.x,r,0);c<n;c++)o[(s-i)*t.width+c-r]=a[s*e.width+c]}}function yS(e,{width:t,height:n}){let r=1/0,i=1/0,a=-1/0,o=-1/0;for(let t of e)r=Math.min(r,t.x),i=Math.min(i,t.y),a=Math.max(a,t.x+t.width),o=Math.max(o,t.y+t.height);return r=Math.max(0,r),i=Math.max(0,i),a=Math.min(t,a),o=Math.min(n,o),a>r&&o>i?{x:r,y:i,width:a-r,height:o-i}:void 0}function bS(e,t,n,r){let i=gS(e),a=gS(n);for(let e of hS(r,t)){let r=Math.min(e.x+e.width,n.width),o=Math.min(e.y+e.height,n.height);for(let s=e.y;s<o;s++)for(let o=e.x;o<r;o++)a[s*n.width+o]=i[(s-t.y)*t.width+o-t.x]}}function xS(e,t,n){let r=gS(e);for(let i of t){let t=Math.min(i.x+i.width,e.width),a=Math.min(i.y+i.height,e.height);for(let o=Math.max(i.y,0);o<a;o++)r.fill(n,o*e.width+Math.max(i.x,0),o*e.width+t)}}var SS=class{constructor(e){this.drawingContext=e,this.stack=[],this.stackPointer=-1,this.hasBroughtBack=!1,this.isAfterUndo=!1}clear(){this.hasBroughtBack=!1,this.isAfterUndo=!1,this.stack.length=0,this.stackPointer=-1,this.leftPixels=void 0}leavePixels(e,t){this.leftPixels={blocks:e,fillStyle:t,value:0,isHeld:!1,isHidden:!1},this.drawLeftPixels(this.leftPixels);let{canvas:n,context:r}=this.drawingContext,[i]=hS(e,{x:0,y:0,width:n?.width??0,height:n?.height??0}),a=i&&r?.getImageData(i.x,i.y,1,1);this.leftPixels.value=a?gS(a)[0]:0,this.updateElement()}wipeLeftPixels(e){let{leftPixels:t}=this;if(!t)return!1;this.leftPixels=void 0;let{blocks:n,isHeld:r,isHidden:i,value:a}=t;return i||this.takeOffScreen(n),e&&r&&this.setInSteps(hS(n,e),a),!i}hideLeftPixels(){let{leftPixels:e}=this;return!e||e.isHidden?!1:(this.takeOffScreen(e.blocks),e.isHidden=!0,!0)}hideHeldPixels(){return this.hasHeldPixels()&&this.hideLeftPixels()}hasHeldPixels(){return!!this.leftPixels?.isHeld}showLeftPixels(){let{leftPixels:e}=this;e?.isHidden&&(e.isHidden=!1,this.drawLeftPixels(e),this.updateElement())}leaveOutPixels(e){let{leftPixels:t}=this;if(!t)return;let n=hS(t.blocks,e);if(n.length===0)return;let r=mS(t.blocks,e);t.isHidden||this.takeOffScreen(n),t.blocks=r,r.length===0&&(this.leftPixels=void 0)}takeLeftPixels(e){let{leftPixels:t}=this;if(t){let n=hS(t.blocks,e);this.leaveOutPixels(e),this.setInSteps(n,t.value)}}keepShownPixels(e,t=!1){let{canvas:n,context:r}=this.drawingContext,i=n&&yS(e,n);if(!r||!i)return;let a=r.getImageData(i.x,i.y,i.width,i.height),o=e;for(let e=this.stackPointer;e>=0;e--){let n=t&&o.length>0,r=n?this.getChangedBox(e):void 0;bS(a,i,n?this.ownPicture(e):this.stack[e].imageData,o),r&&(o=mS(o,r))}let{leftPixels:s}=this;s&&(s.blocks=e.reduce((e,t)=>mS(e,t),s.blocks))}keepLeftPixels(){let{leftPixels:e}=this;e&&(this.showLeftPixels(),this.setInSteps(e.blocks,e.value,this.stack.length),this.leftPixels=void 0)}commit(e,t=!1){let n=this.readEntry();n&&this.bakeLeftPixels(n,e);let r=n&&this.shareUnchanged(n);r&&(r.changesAll=t),this.push(r),this.updateElement()}markChanged(){this.drawingContext.document.dirty=!0}commitIfChanged(){let e=this.readEntry(),t=!e||!this.isCurrentEntry(e);return t&&(e&&this.bakeLeftPixels(e),this.push(e)),this.updateElement(),t}undo(){if(!this.canUndo())throw Error(`No actions to undo.`);this.stackPointer--,this.restoreEntry(),this.isAfterUndo=!0}redo(){if(!this.canRedo())throw Error(`No actions to redo.`);this.stackPointer++,this.restoreEntry(),this.isAfterUndo=!1}revert(){this.stackPointer>=0&&this.restoreEntry()}repeatLast(){let e=this.stack[this.stackPointer];e&&this.push({...e}),this.updateElement()}replaceLast(){this.canUndo()?this.stackPointer--:this.clear(),this.commit()}dropLast(){this.canUndo()?(this.stackPointer--,this.restoreEntry(),this.push({...this.stack[this.stackPointer]}),this.updateElement()):this.revert()}loseLastStep(){let e=this.stack[this.stackPointer],t=this.stack[this.stackPointer-1];this.hasBroughtBack||(this.isAfterUndo?(this.redo(),this.hasBroughtBack=!0):t?.width===e?.width&&t?.height===e?.height?this.dropLast():this.revert())}bakeLeftPixels(e,t){let{leftPixels:n}=this,r=this.stack[this.stackPointer];if(!n||n.isHidden||!r)return;n.isHeld=!0;let{blocks:i,value:a}=n,o=t&&(Array.isArray(t)?t:[t]),s=o?o.flatMap(e=>hS(i,e)):i,c=o?o.reduce((e,t)=>mS(e,t),i):[];vS(r.imageData,e.imageData,c),this.setInSteps(s,a),n.blocks=c,c.length===0&&(this.leftPixels=void 0)}setInSteps(e,t,n=this.stackPointer+1){for(let{imageData:r}of this.stack.slice(0,n))xS(r,e,t)}getChangedBox(e){let t=this.stack[e],n=this.stack[e-1],{width:r,height:i}=t;return t.changesAll||n?.width!==r||n.height!==i?{x:0,y:0,width:r,height:i}:function(e,t){if(e===t)return;let n=gS(e),r=gS(t),{width:i}=e,a=i,o=-1,s=-1,c=-1;for(let e=0;e<n.length;e++)if(n[e]!==r[e]){let t=e%i,n=(e-t)/i;o=o<0?n:o,c=n,a=Math.min(a,t),s=Math.max(s,t)}return o<0?void 0:{x:a,y:o,width:s-a+1,height:c-o+1}}(t.imageData,n.imageData)}ownPicture(e){let t=this.stack[e];return this.stack.some((n,r)=>r!==e&&n.imageData===t.imageData)&&(t.imageData=structuredClone(t.imageData)),t.imageData}shareUnchanged(e){let t=this.stack[this.stackPointer];return!t||!_S(e,t,t.imageData)?e:{...t}}readEntry(){let{canvas:e,context:t}=this.drawingContext,n=e?.width??0,r=e?.height??0,i=t?.getImageData(0,0,n,r);return r&&n&&i?{height:r,width:n,imageData:i}:void 0}push(e){if(this.hasBroughtBack=!1,this.isAfterUndo=!1,this.drawingContext.document.dirty=!0,this.stack.splice(this.stackPointer+1),this.stack.length===4&&this.stack.shift(),e){let t=this.stack.push(e);this.stackPointer=t-1}}isCurrentEntry(e){if(this.stackPointer<0)return!1;let t=this.stack[this.stackPointer],{leftPixels:n}=this;return _S(e,t,n&&!n.isHidden?function(e,t,n){let r={data:new Uint8ClampedArray(e.data),width:e.width,height:e.height};return xS(r,t,n),r}(t.imageData,n.blocks,n.value):t.imageData)}restoreEntry(){let{height:e,width:t,imageData:n}=this.stack[this.stackPointer],{canvas:r,previewCanvas:i,context:a}=this.drawingContext;r&&i&&a&&((r.width!==t||r.height!==e)&&(this.leftPixels=void 0),r.height=i.height=e,r.width=i.width=t,a.putImageData(n,0,0),this.leftPixels&&!this.leftPixels.isHidden&&this.drawLeftPixels(this.leftPixels)),this.updateElement()}takeOffScreen(e){let t=this.stack[this.stackPointer],{canvas:n,context:r}=this.drawingContext;if(!t||!r||!n)return;let i=yS(e,n);if(!i)return;let{x:a,y:o,width:s,height:c}=i,l=r.getImageData(a,o,s,c);vS(t.imageData,l,e,a,o),r.putImageData(l,a,o),this.updateElement()}drawLeftPixels(e){let{context:t}=this.drawingContext;if(t){let{fillStyle:n}=t;t.fillStyle=e.fillStyle;for(let{x:n,y:r,width:i,height:a}of e.blocks)t.fillRect(n,r,i,a);t.fillStyle=n}}updateElement(){k(this.drawingContext.element)}get currentStep(){return this.stack[this.stackPointer]}canUndo(){return this.stackPointer>0}canRedo(){return this.stackPointer>=0&&this.stackPointer<this.stack.length-1}},CS=new Set([`checkbox`,`radio`,`range`,`button`,`file`,`reset`,`submit`,`color`]);function wS(e){return!!e.isComposing||e.keyCode===229}function TS(e){return wS(e)||(e.composedPath?.()[0])?.classList?.contains(`edit-control`)?!1:!function(e){let{tagName:t}=e,n=t===`INPUT`&&!CS.has(e.type??``)||t===`TEXTAREA`||t===`SELECT`;return!!e.isContentEditable||n&&!e.readOnly}(e.target??e.srcElement??{})}function ES(e){return e.key===`F1`&&!e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey}function eC(e,t){return[...e.dataTransfer?.types??[]].includes(`Files`)&&!w(t)}async function tC(e,t){let n=await Promise.all(e.map(e=>nC(e))),r=n.find(e=>e&&`file`in e),i=n.find(e=>e&&`folder`in e);if(r&&`file`in r){let e=w9(t);await lS(r.file,r.handle,t,!0)&&!e&&i&&`folder`in i&&await uS(i.folder,O(t))}else i&&`folder`in i&&await uS(i.folder,t)}async function nC(e){if(e.folder!==void 0)return{folder:e.folder};try{let t=await e.handle;if(t&&!rC(t))return{folder:t.name};let n=e.file??await t?.getFile();return n?(await n.slice(0,1).arrayBuffer(),{file:n,handle:t??void 0}):void 0}catch{}}function rC(e){return e.kind===`file`}var iC=8192,aC=class{canExecute(e){let t=B(e);return t?t.hasSelection():!!e.selection}execute(e,t=!1){let n=B(e);if(n){n.clearSelection();return}let{history:r,selection:i}=e;if(i&&e.context){let n=!!i.pasted||!!i.revertedPaste,{emptied:a,x:o,y:s,width:c,height:l}=i,u={x:o,y:s,width:c,height:l};fm(e),function(e){let{context:t,colors:n,previewContext:r,selection:i}=e;t&&i&&(rh(e),i.pixels?A(r):sh(t,i,n.secondary))}(e),n?r?.commitIfChanged()&&r.commit():r?.commit(u),function(e,t){return e===`box`||t&&e===`paste`}(a,t)&&r?.commit(u)}}};async function oC(e,t,n){let{width:r,height:i}=t,a=sC(e,t),o=document.createElement(`canvas`);o.width=r,o.height=i;let s=o.getContext(`2d`),c=s?.createImageData(r,i);if(s&&c){c.data.set(a.data);let e=function(e){let{copyMask:t,mask:n,pixels:r}=e;return r?void 0:t??n}(t);if(e){let{r:t,g:r,b:i}=nu(n);e.forEach((e,n)=>{e||c.data.set([t,r,i,255],4*n)})}s.putImageData(c,0,0)}return n7(o)}function sC(e,{x:t,y:n,width:r,height:i,pixels:a}){return a??e.getImageData(t,n,r,i)}var cC=class{canExecute(e){let t=B(e);return t?t.hasSelection():`write`in navigator.clipboard&&!!e.selection}async execute(e){let t=B(e);if(t){await t.copy();return}let{colors:n,context:r}=e,i=ih(e);r&&i&&await navigator.clipboard.write([new ClipboardItem({"image/png":oC(r,i,n.secondary)})])}},lC=class{canExecute({selection:e}){return!!e}async execute(e){let{colors:t,context:n}=e,r=ih(e);n&&r&&await d5(await oC(n,r,t.secondary))}},uC=class{constructor(){this.copy=new cC,this.clearSelection=new aC}canExecute(e){return this.copy.canExecute(e)&&this.clearSelection.canExecute(e)}async execute(e){let t=B(e);t?await t.cut():(await this.copy.execute(e),this.clearSelection.execute(e,!0))}};function dC(e){u1(e.tool)&&(e.previousEditingTool=e.tool),e.text.active=!1,cg(e),e.tool!==x_&&e.element?.forgetTool?.(),e.tool=x_}function fC(e,{canvas:t}){let n=t?.ownerDocument.createElement(`canvas`);if(!n)return;let{width:r,height:i}=e;n.width=r,n.height=i;let a=n.getContext(`2d`);if(a)return a.fillStyle=`white`,a.fillRect(0,0,r,i),a.drawImage(e,0,0),a.getImageData(0,0,r,i)}function pC({canvas:e,context:t,colors:n,history:r},i=!0){e&&t&&r&&(t.fillStyle=n.secondary,t.fillRect(0,0,e.width,e.height),i&&r.commit(void 0,!0))}function mC(e,t,n){let{canvas:r,previewCanvas:i,context:a}=e;if(!r||!i||!a)return;let o=a.getImageData(0,0,r.width,r.height);r.width=i.width=t,r.height=i.height=n,pC(e,!1),a.putImageData(o,0,0)}async function hC(e,t){let{canvas:n,context:r,previewCanvas:i}=t;if(!n||!r||!i)return;if(K(t),!Sc(e.width,e.height)){await Cc(t.element);return}let a=fC(e,t),o;if(!a)return;if(e.width>n.width||e.height>n.height){let r=await _c(t.element,`The image in the clipboard is larger than the bitmap.
Would you like the bitmap enlarged?`,`question`,`Paint`,`yes-no-cancel`);if(r!==`yes`&&r!==`no`)return;if(r===`yes`&&(o={width:Math.max(e.width,n.width),height:Math.max(e.height,n.height)},!Sc(o.width,o.height))){await Cc(t.element);return}}let s=O(t);s.element?.endText?.(),o&&(mC(s,o.width,o.height),s.history?.commit()),s.blackAndWhite&&du(a.data),dC(s),s.selection={...Ts(s),width:e.width,height:e.height,pixels:a,pasted:!0},k(s.element)}var gC=class{canExecute(){return!!navigator.clipboard?.read}async execute(e){let t=B(e);if(t){await t.paste();return}let n=await navigator.clipboard.read();for(let t of n)for(let n of t.types.filter(e=>/^image\//.test(e)))try{await hC(await nS(await t.getType(n)),e);return}catch(e){console.error(`Clipboard API paste error`,e)}}},_C=class{async execute(e){let t;try{t=await l5(v9())}catch(t){throw B(e)?.releaseKeys(),t}if(t.size===0)return;let n=await iS(t,e.element).catch(()=>void 0);n&&await hC(n,e)}},vC=class{canExecute(e){return e&&B(e)?!1:e?.history?.canRedo()??!1}execute(e){if(!e?.history?.canRedo())return;let t=O(e);t.tool.instance?.onRepeat?.(t)||K(e),e.history.canRedo()&&e.history.redo()}},yC=class{execute(e){let t=B(e);if(t){t.selectAll();return}if(!e.canvas)return;K(e),dC(e);let{width:n,height:r}=e.canvas;e.selection={x:0,y:0,width:n,height:r},k(e.element)}},bC={caption:`Undo`,mnemonic:`U`,shortcut:`Ctrl+Z`,helpText:`Undoes the last action.`,instance:new class{canExecute(e){return e&&B(e)?!0:(e?.tool.instance?.isDrawing?.(e)??!1)||(e?.history?.canUndo()??!1)}execute(e){let t=e&&B(e);if(t){t.undo();return}let n=e?.tool.instance;e&&(n?.onUndo?n.onUndo(e):n?.onCancel?.(e))||e?.history?.undo()}}},xC={caption:`Cut`,mnemonic:`t`,shortcut:`Ctrl+X`,helpText:`Cuts the selection and puts it on the Clipboard.`,instance:new uC},SC={caption:`Copy`,mnemonic:`C`,shortcut:`Ctrl+C`,helpText:`Copies the selection and puts it on the Clipboard.`,instance:new cC},CC={caption:`Paste`,mnemonic:`P`,shortcut:`Ctrl+V`,helpText:`Inserts the contents of the Clipboard.`,instance:new gC},wC={caption:`Clear Selection`,mnemonic:`l`,shortcut:`Del`,helpText:`Deletes the selection.`,instance:new aC},TC={caption:`Select All`,mnemonic:`A`,shortcut:`Ctrl+L`,helpText:`Selects everything.`,instance:new yC},EC={caption:`Copy To...`,mnemonic:`o`,helpText:`Copies the selection to a file.`,instance:new lC},ew={caption:`Paste From...`,mnemonic:`F`,helpText:`Pastes a file into the selection.`,instance:new _C},tw={caption:`Edit`,mnemonic:`E`,helpText:``,entries:[bC,{caption:`Repeat`,mnemonic:`R`,shortcut:`F4`,helpText:`Redoes the previously undone action.`,instance:new vC},{separator:!0},xC,SC,CC,wC,TC,{separator:!0},EC,ew]},nw=class{async execute(e){try{e.selection?.pixels&&K(e);let{element:t}=e,n=!!t?.holdsDeletedText;t?.endText?.(),n&&e.history?.commit(),await T9(e),e.document.closing=!0,window.close(),e.document.closing=window.closed}catch{}}},rw=class{canExecute({selection:e,text:t}){return!e&&!t?.active}execute(e){K(e),pC(e)}},iw=class{async execute(e){try{K(e),await T9(e),o5(e);let t=O(e),n=t.colors.secondary;t.blackAndWhite=!1,t.palette=[...Tl],t.selectedPaletteIndex=0,t.colors={...wl,secondary:n},__(t);let{width:r,height:i}=Ec();mC(t,r,i),t.history?.clear(),new rw().execute(t),t.colors={...wl},n9(void 0,d1,t)}catch{}}},aw=class{async execute(e){K(e);let t=await l5(v9());await lS(t,t.handle,e)}},ow=class{execute(e){K(e),window.print()}},sw=`Opens this document.`,cw={caption:`Recent File`,instance:null,helpText:sw},lw=class{constructor(e){this.handle=e}async execute(e){let{handle:t}=this,n,r;try{if(!await dw(t))return;n=await t.getFile()}catch(t){uw(t)&&await this.refuseVanishedFile(e,!0);return}try{r=await lS(n,t,e)}catch(t){if(!uw(t))throw t;await this.refuseVanishedFile(e,!1);return}r||await y7(t)}async refuseVanishedFile(e,t){let n=function(e){return`${S7(e)}
Cannot find this file.
Please verify that the correct path and file name are given.`}(this.handle.name);t?await dS(n,e):await vc(e.element,n),await y7(this.handle)}};function uw(e){return e instanceof DOMException&&e.name===`NotFoundError`}async function dw(e){let t={mode:`read`};return await e.queryPermission(t)===`granted`||await e.requestPermission(t)===`granted`}var fw,pw=class{constructor(){this.fakePng=this.getFileFromPngBlob(new Blob,`fake.png`)}canExecute(){return!!navigator.canShare&&navigator.canShare({files:[this.fakePng]})}async execute(e){let{canvas:t,document:n}=e;if(t){let e=await n7(t);await navigator.share({files:[this.getFileFromPngBlob(e,`${n.title}.png`)],title:n.title})}}getFileFromPngBlob(e,t){return new File([e],t,{type:`image/png`})}},mw=[{caption:`New`,mnemonic:`N`,shortcut:`Ctrl+N`,helpText:`Creates a new document.`,instance:new iw},{caption:`Open...`,mnemonic:`O`,shortcut:`Ctrl+O`,helpText:`Opens an existing document.`,instance:new aw},{caption:`Save`,mnemonic:`S`,shortcut:`Ctrl+S`,helpText:`Saves the active document.`,instance:new C9},{caption:`Save As...`,mnemonic:`A`,helpText:`Saves the active document with a new name.`,instance:new y9},{separator:!0},{caption:`Print Preview`,mnemonic:`v`,helpText:`Displays full pages.`,instance:new ow},{caption:`Page Setup...`,mnemonic:`t`,helpText:`Changes the page layout.`,instance:new ow},{caption:`Print...`,mnemonic:`P`,shortcut:`Ctrl+P`,helpText:`Prints the active document and sets printing options.`,instance:new ow},{separator:!0},{caption:`Send...`,mnemonic:`e`,helpText:`Sends a picture by using mail or fax.`,instance:new pw},{separator:!0},{caption:`Set As Wallpaper (Tiled)`,mnemonic:`W`,helpText:`Tiles this bitmap as the desktop wallpaper.`,instance:null},{caption:`Set As Wallpaper (Centered)`,mnemonic:`l`,helpText:`Centers this bitmap as the desktop wallpaper.`,instance:null},{separator:!0}],hw=[{separator:!0},{caption:`Exit`,mnemonic:`x`,shortcut:`Alt+F4`,helpText:`Quits Paint.`,instance:new nw}],gw,_w={caption:`File`,mnemonic:`F`,helpText:``,get entries(){let e=function(){let e=p7;return fw?.files!==e&&(fw={files:e,entries:e.length?e.map((e,t)=>({caption:function(e,t){return`${e+1} ${S7(t)}`}(t,e.name),mnemonic:String(t+1),helpText:sw,instance:new lw(e)})):[cw]}),fw.entries}();return gw?.recent!==e&&(gw={recent:e,all:[...mw,...e,...hw]}),gw.all}},vw=class{execute(e){T(e.element,`paint-dialog-about`)}},yw={caption:`Help`,mnemonic:`H`,helpText:``,entries:[{caption:`Help Topics`,mnemonic:`H`,helpText:`Displays Help for the current task or command.`,instance:new class{execute(e){S(e.element)?.shadowRoot?.querySelector(`paint-help`)?.showTopics()}}},{separator:!0},{caption:`About Paint`,mnemonic:`A`,helpText:`Displays program information, version number, and copyright.`,instance:new vw}]},bw=class{async execute(e){K(e);let{previewCanvas:t,context:n,element:r}=e;if(!t||!n)return;let{canvas:i}=n;this.unit??=_0();let a=await T(r,`paint-dialog-attributes`,{fields:p0({width:i.width,height:i.height},this.unit),color:e.blackAndWhite?`black-and-white`:`colors`,keepUnit:e=>this.keepUnit(e)});if(!a)return;this.keepUnit(a.unit);let{width:o,height:s}=a,c=await xw(r,o,s);if(c===`stop`)return;let l=a.color===`black-and-white`&&!e.blackAndWhite?await function(e){return T(e,`paint-dialog-message-box`,{prompt:`Converting to black and white cannot be undone.  This action affects the current file and may cause some loss of color information.
Do you want to continue?`,icon:`warning`,title:`Paint`,layout:`yes-no`,closeDisabled:!0,width:Sw})}(r):void 0,u=o!==i.width||s!==i.height;c===`apply`&&u&&(mC(e,o,s),e.history?.commit(),el({width:o,height:s}));let d=O(e);c===`apply`&&u&&d.tool===T_&&(d.tool=d.previousEditingTool),l===`yes`?function(e){let{canvas:t,context:n,history:r,palette:i}=e;if(!t||!n)return;let a=n.getImageData(0,0,t.width,t.height);du(a.data),n.putImageData(a,0,0),e.blackAndWhite=!0,e.palette=function(e){return ru.map((t,n)=>{let r=e[n]??Tl[n];return hu(r,Tl[n])?t:r})}(i),e.document.dirty=!0,r?.clear(),r?.commit()}(d):a.color===`colors`&&d.blackAndWhite&&i5(d),k(d.element)}keepUnit(e){this.unit=e,v0(e)}};async function xw(e,t,n){return t>0&&n>0?Sc(t,n)?`apply`:(await Cc(e),`stop`):(await vc(e,`Bitmaps must be greater than one pixel on a side.`),t<0||n<0?`stop`:(el({width:t,height:n}),`refused`))}var Sw=497,Cw=class{execute(e){let{selection:t}=e;if(t||K(e),t?.pixels){t.hidden=void 0,t.staleHole=void 0,t.leftOutLight?.light&&(t.leftOutLight=void 0);let{data:n}=t.pixels;for(let e=0;e<n.length;e++)e%4!=3&&(n[e]=255-n[e]);k(e.element);return}let{canvas:n,context:r,history:i}=e;if(r&&n){let a=r.globalCompositeOperation;if(r.globalCompositeOperation=`difference`,r.fillStyle=`white`,t){let{x:n,y:i,width:a,height:o}=t;t.before={x:n,y:i,pixels:r.getImageData(n,i,a,o)},wm(e),t.copy??=t.before,r.fillRect(t.x,t.y,t.width,t.height)}else r.fillRect(0,0,n.width,n.height);r.globalCompositeOperation=a,i?.commit()}}};function ww(e){return e.action===`rotate`&&e.param!==180}function Tw(e,t,n){let r=iT(t,n),i=e.createImageData(r.width,r.height);return nT(aT(t.data),t,n,aT(i.data)),i}function Ew(e,{width:t,height:n}){let r=Math.max(0,e.x),i=Math.max(0,e.y),a={x:r,y:i,width:Math.min(t,e.x+e.width)-r,height:Math.min(n,e.y+e.height)-i},{mask:o}=e;if(!o)return a;let s=new Uint8Array(a.width*a.height);for(let t=0;t<a.height;t++){let n=(t+i-e.y)*e.width+r-e.x;s.set(o.subarray(n,n+a.width),t*a.width)}return{...a,mask:s}}function eT(e,{width:t,height:n},r){let i=iT({width:t,height:n},r),a=new Uint8Array(i.width*i.height);return a.forEach((o,s)=>{let c=s%i.width,l=Math.floor(s/i.width);r.action===`rotate`&&r.param===270&&(c=i.width-1-c,l=i.height-1-l),a[s]=c<t&&l<n?e[l*t+c]:0}),a}function tT(e,t){if(!ww(t))return{...e};let{x:n,y:r,width:i,height:a}=e,o=n+Math.floor(i/2),s=r+Math.floor(a/2);return{x:o-Math.floor(a/2),y:s-Math.floor(i/2),width:a,height:i}}function nT(e,t,n,r){let i=iT(t,n).width,a=rT(n,t);for(let n=0;n<r.length;n++){let o=a(n%i,Math.floor(n/i));r[n]=e[o.y*t.width+o.x]}}function rT(e,{width:t,height:n}){return e.action===`flip`?e.param===`horizontal`?(e,n)=>({x:t-1-e,y:n}):(e,t)=>({x:e,y:n-1-t}):e.param===90?(e,t)=>({x:t,y:n-1-e}):e.param===180?(e,r)=>({x:t-1-e,y:n-1-r}):(e,n)=>({x:t-1-n,y:e})}function iT({width:e,height:t},n){return ww(n)?{width:t,height:e}:{width:e,height:t}}function aT(e){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}var oT=class e{async execute(t){t.selection||K(t);let n=await T(t.element,`paint-dialog-flip-and-rotate`);if(!n)return;let r=O(t);r.selection?(wm(r),e.changeSelection(r,n),k(r.element)):e.changePicture(r,n)}static changeSelection(t,n){let{canvas:r,context:i,history:a,selection:o}=t;if(!o||!i)return;let s=ww(n);if(!o.pixels&&!s){e.changeAreaPicture(t,n);return}let c=!o.pixels;c&&(a?.commit(sT(o)),o.mask&&r&&Object.assign(o,Ew(o,r))),ym(t,!1),o.pixels&&(o.hidden=void 0,o.staleHole=void 0,s&&!o.mask&&(o.leftOutLight=void 0),o.liftedWithStep||=c,o.mask&&s?e.turnArea(t,n):(o.mask&&=function(e,t,n){let r=new Uint8Array(e.length);return nT(e,t,n,r),r}(o.mask,o,n),o.pixels=Tw(i,o.pixels,n),Object.assign(o,tT(o,n))))}static changeAreaPicture(e,t){let{canvas:n,context:r,history:i,selection:a}=e;if(!n||!r||!a)return;i?.leaveOutPixels({...sT(a),width:a.width+1,height:a.height+1});let{x:o,y:s,width:c,height:l}=Ew(a,n),u=r.getImageData(o,s,c,l);r.putImageData(Tw(r,u,t),o,s),a.before={x:o,y:s,pixels:function(e,t,n){return n.action===`rotate`&&n.param===180?Tw(e,t,{action:`flip`,param:`horizontal`}):t}(r,u,t)},a.copy??={x:o,y:s,pixels:u},i?.commit(sT(a))}static turnArea(e,t){let{context:n,selection:r}=e;n&&r?.pixels&&r.mask&&(r.mask=eT(r.mask,r,t),r.pixels=Tw(n,r.pixels,t),Object.assign(r,tT(r,t)))}static changePicture(e,t){let{canvas:n,context:r,history:i,previewCanvas:a}=e;if(!n||!r||!a||!i)return;let o=Tw(r,r.getImageData(0,0,n.width,n.height),t);ww(t)&&(n.width=a.width=o.width,n.height=a.height=o.height),r.putImageData(o,0,0),i.commit()}};function sT({x:e,y:t,width:n,height:r}){return{x:e,y:t,width:n,height:r}}function cT(e,t){return e+Math.trunc(e*(t-100)/100)}function lT(e,t){return Math.round(e*pT(t))}function uT(e,t,n,r,i){let{width:a,height:o}=dT(t,n,r),s=e.createImageData(a,o),c=fT(s);return function(e,t,n){let r=({r:e,g:t,b:n})=>new Uint32Array(new Uint8Array([e,t,n,255]).buffer)[0];if(typeof n!=`function`)e.fill(r(n));else for(let i=0;i<e.length;i++)e[i]=r(n(i%t,Math.floor(i/t)))}(c,a,i),function(e,t,n,r,i,a){let o=e.length/t,s=n.length/r,c=function(e,t,n){let r=n?e-1:e+1;return Array.from({length:e},(e,n)=>Math.round((r-n)*pT(t)))}(i?o:t,a,i);for(let a=0;a<o;a++)for(let o=0;o<t;o++){let l=i?o+c[a]:o,u=i?a:a+c[o];u<s&&(n[u*r+l]=e[a*t+o])}}(fT(t),t.width,c,a,n,r),s}function dT({width:e,height:t},n,r){let i=lT(n?t:e,r);return n?{width:e+i,height:t}:{width:e,height:t+i}}function fT({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}function pT(e){return Math.tan(e*Math.PI/180)}var mT=class e{async execute(t){t.selection||(t.element?.endText?.(),K(t));let n=await T(t.element,`paint-dialog-stretch-skew`);if(!n)return;let r=O(t);r.selection?await e.changeSelection(r,n):await e.changePicture(r,n),k(r.element)}static async changeSelection(t,n){let{colors:r,context:i,selection:a}=t;if(!a||!i)return;let o=n.stretchHorizontal?cT(a.width,n.percent):a.width,s=n.stretchHorizontal?a.height:cT(a.height,n.percent);if(o!==a.width||s!==a.height){if(!await e.fits(t,o,s))return;e.lift(t),bm(t,{...a,width:o,height:s},{area:n.stretchHorizontal})}let{skewHorizontal:c,degrees:l}=n,u=lT(c?a.height:a.width,l);if(!(l>0&&await e.fits(t,a.width+(c?u:0),a.height+(c?0:u)))||(e.lift(t),!a.pixels))return;a.mask&&=function(e,t,n,r){let{width:i,height:a}=dT(t,n,r),o=new Uint8Array(i*a);for(let n=0;n<t.height;n++){let r=n*t.width;o.set(e.subarray(r,r+t.width),n*i)}return o}(a.mask,a,c,l);let d=dT(a.pixels,c,l),f=function(e,t,n){return{x:e.x+Math.trunc((e.width-t)/2),y:e.y+Math.trunc((e.height-n)/2),width:t,height:n}}(a,d.width,d.height);a.pixels=uT(i,a.pixels,c,l,gu(r.secondary,t)),a.leftOutLight=void 0,Object.assign(a,f)}static lift(e){let{boxPress:t,history:n,selection:r}=e,i=!t.shift,a=!r?.pixels;i&&a&&n?.commit(),ym(e,!1),r&&(r.hidden=void 0,r.staleHole=void 0,r.liftedWithoutStep||=a&&!i,r.liftedWithStep||=a&&i)}static async changePicture(t,n){let{canvas:r,colors:i,context:a}=t;if(!r||!a)return;let o=n.stretchHorizontal?cT(r.width,n.percent):r.width,s=n.stretchHorizontal?r.height:cT(r.height,n.percent);if(o!==r.width||s!==r.height){if(!await e.replacePicture(t,o,s,e=>gm(a,e,o,s,t.blackAndWhite)))return;el({width:o,height:s})}if(n.degrees>0){let{skewHorizontal:o,degrees:s}=n,c=gu(i.secondary,t),l=lT(o?r.height:r.width,s);await e.replacePicture(t,r.width+(o?l:0),r.height+(o?0:l),e=>uT(a,e,o,s,c))}}static async fits({element:e},t,n){return Sc(t,n)?!0:(await Cc(e),!1)}static async replacePicture(t,n,r,i){let{canvas:a,context:o,history:s}=t;if(!a||!o||!await e.fits(t,n,r))return!1;let c=i(o.getImageData(0,0,a.width,a.height));return mC(t,c.width,c.height),o.putImageData(c,0,0),s?.commit(),!0}},hT={caption:`Flip/Rotate...`,mnemonic:`F`,helpText:`Flips or rotates the picture or a selection.`,instance:new oT},gT={caption:`Stretch/Skew...`,mnemonic:`S`,shortcut:`Ctrl+W`,helpText:`Stretches or skews the picture or a selection.`,instance:new mT},_T={caption:`Invert Colors`,mnemonic:`I`,shortcut:`Ctrl+I`,helpText:`Inverts the colors of the picture or a selection.`,instance:new Cw},vT={caption:`Image`,mnemonic:`I`,helpText:``,entries:[hT,gT,_T,{caption:`Attributes...`,mnemonic:`A`,shortcut:`Ctrl+E`,helpText:`Changes the attributes of the picture.`,instance:new bw},{caption:`Clear Image`,mnemonic:`C`,shortcut:`Ctrl+Shft+N`,helpText:`Clears the picture or selection.`,instance:new rw}]},yT=class{async execute({palette:e}){let t=e.length,n=4+t*4,r=24+t*4,i=new ArrayBuffer(r),a=new Uint8Array(i),o=new DataView(i),s=new TextEncoder;a.set(s.encode(`RIFF`)),o.setUint32(4,r-8,!0),a.set(s.encode(`PAL `),8),a.set(s.encode(`data`),12),o.setUint32(16,n,!0),o.setUint16(20,768,!0),o.setUint16(22,t,!0);let c=document.createElement(`canvas`).getContext(`2d`);for(let n=0;n<t;n++){c.fillStyle=e[n],c.fillRect(0,0,1,1);let[t,r,i]=c.getImageData(0,0,1,1).data,a=24+n*4;o.setUint8(a,t),o.setUint8(a+1,r),o.setUint8(a+2,i),o.setUint8(a+3,0)}await d5(new Blob([i],{type:`application/octet-stream`}),{fileName:`untitled.pal`,extensions:[`.pal`],description:`Palette`})}},bT=class{async execute(e){try{let t=await l5({extensions:[`.pal`],description:`Palette`});await this.updateContextFromFile(t,e)}catch{}}async updateContextFromFile(e,t){try{let n=await e.arrayBuffer(),{palette:r}=t;this.readPalette(n).slice(0,r.length).forEach((e,t)=>r[t]=e),k(t.element)}catch{await vc(t.element,`${e.name}
Paint cannot open this file.
The file is not in the correct format.`)}}readPalette(e){let t=new DataView(e),n=new TextDecoder;if(n.decode(e.slice(0,4))!==`RIFF`)throw Error(`Non-RIFF palettes are not supported.`);if(n.decode(e.slice(8,12))!==`PAL `)throw Error(`Only PAL form types are supported.`);if(n.decode(e.slice(12,16))!==`data`)throw Error(`Expected a data chunk.`);let r=[],i=t.getUint16(22,!0);for(let e=0;e<i;e++){let n=24+e*4,i=t.getUint8(n),a=t.getUint8(n+1),o=t.getUint8(n+2);r.push(`rgb(${i} ${a} ${o})`)}return r}},xT=class{isChecked({drawOpaque:e}){return e}execute(e){xm(e,!e.drawOpaque),k(e.element)}};async function ST(e,t,n){let r=gy(O(e),t,n),i=await T(e.element,`paint-dialog-edit-colors`,{color:r.color,customColors:[...O(e).customColors],onCustomColorsChange:t=>{let n=O(e);n.customColors=t,k(n.element)}});if(i){let t=O(e);_y(t,r,i.color),k(t.element)}B(O(e))?.releaseKeys()}var CT={caption:`Options`,mnemonic:`O`,helpText:``,entries:[{caption:`Edit Colors...`,mnemonic:`E`,helpText:`Creates a new color.`,instance:new class{async execute(e){await ST(e,`menu`)}}},{caption:`Get Colors...`,mnemonic:`G`,helpText:`Uses a previously saved palette of colors.`,instance:new bT},{caption:`Save Colors...`,mnemonic:`S`,helpText:`Saves the current palette of colors to a file.`,instance:new yT},{caption:`Draw Opaque`,mnemonic:`D`,helpText:`Makes the current selection either opaque or transparent.`,instance:new xT}]},wT=class{async execute(e){let t=await T(e.element,`paint-dialog-custom-zoom`,{currentMagnifierSize:e.magnifierSize});t?.magnifierSize?(h_(e,t.magnifierSize),k(e.element)):B(e)?.releaseKeys()}},TT=class{canExecute(e){return e.magnifierSize!==4}execute(e){h_(e,4),k(e.element)}},ET=class{canExecute(e){return e.magnifierSize!==1}execute(e){h_(e,1),k(e.element)}},eE=class{isChecked(e){return e.text.showToolbar??!1}canExecute(e){return e.text.active}execute(e){if(e.text.showToolbar=!e.text.showToolbar,cg(e),k(e.element),e.view.textToolbar){let t=e.element?.getRootNode();requestAnimationFrame(()=>t?.querySelector(`paint-dialog-text-toolbar`)?.focus())}}},tE=`rgb(0 0 128)`,nE=`#ffffff`,rE=3;function iE({x:e,y:t,width:n,height:r},i){let a=e-2+(i.x?rE:0),o=t-2+(i.y?rE:0),s=a+n-3,c=o+r-3,l=(e,t)=>({x:e,y:t,dark:(Math.floor((e+3)/4)+Math.floor((t+5)/4))%2==1}),u=[];for(let e=a+2;e<=s-2;e++)u.push(l(e,o),l(e,c));for(let e=o+2;e<=c-2;e++)u.push(l(a,e),l(s,e));return u}var aE=class{async execute(e){let{canvas:t,selection:n}=e;if(!t)return;B(e)?.releaseKeys();let r=!!n?.pixels&&!n.hidden;if(!n){await t.requestFullscreen();return}let{view:i,discard:a}=this.createView(t,i=>{r&&Tm({...e,context:i}),function(e,t,n){for(let{x:r,y:i,dark:a}of iE(t,n))e.fillStyle=a?tE:nE,e.fillRect(r,i,1,1)}(i,n,function(e,t){return{x:!!t&&e.width<=t.width,y:!!t&&e.height<=t.height}}(t,t.ownerDocument.defaultView?.screen))});try{await i.requestFullscreen()}catch(e){throw a(),e}}createView(e,t){let{ownerDocument:n}=e,r=n.createElement(`canvas`);r.width=e.width,r.height=e.height,r.style.imageRendering=`pixelated`;let i=r.getContext(`2d`);i&&(i.drawImage(e,0,0),t(i));let a=!1,o=()=>{n.exitFullscreen().catch(()=>{})},s=e=>{e.repeat||(a=!0,o())},c=()=>{n.removeEventListener(`keydown`,s,!0),n.removeEventListener(`pointerdown`,s,!0),r.remove()};return n.addEventListener(`keydown`,s,!0),n.addEventListener(`pointerdown`,s,!0),r.addEventListener(`fullscreenchange`,()=>{n.fullscreenElement===r?a&&o():c()}),function(e,t){let n=S(t);n&&wr.set(e,n)}(r,e),n.body.append(r),{view:r,discard:c}}},oE=class{isChecked({view:{statusBar:e}}){return e}execute(e){e.view.statusBar=!e.view.statusBar,k(e.element)}},sE=class{isChecked({view:{toolBox:e}}){return e}execute(e){gl(e,`toolBox`,!e.view.toolBox),k(e.element)}},cE=class{isChecked({view:{colorBox:e}}){return e}execute(e){gl(e,`colorBox`,!e.view.colorBox),k(e.element)}},lE=class{canExecute(e){return e.magnifierSize>=4}isChecked(e){return this.canExecute(e)&&e.showGrid==1}execute(e){e.showGrid=!e.showGrid,k(e.element)}},uE={caption:`Text Toolbar`,mnemonic:`e`,helpText:`Shows or hides the text toolbar.`,instance:new eE},dE=[_w,tw,{caption:`View`,mnemonic:`V`,helpText:``,entries:[{caption:`Tool Box`,shortcut:`Ctrl+T`,mnemonic:`T`,helpText:`Shows or hides the tool box.`,instance:new sE},{caption:`Color Box`,shortcut:`Ctrl+A`,mnemonic:`C`,helpText:`Shows or hides the color box.`,instance:new cE},{caption:`Status Bar`,mnemonic:`S`,helpText:`Shows or hides the status bar.`,instance:new oE},{separator:!0},{caption:`Zoom`,mnemonic:`Z`,helpText:``,entries:[{caption:`Normal Size`,mnemonic:`N`,shortcut:`Ctrl+PgUp`,helpText:`Zooms the picture to 100%.`,instance:new ET},{caption:`Large Size`,mnemonic:`L`,shortcut:`Ctrl+PgDn`,helpText:`Zooms the picture to 400%.`,instance:new TT},{caption:`Custom...`,mnemonic:`u`,helpText:`Zooms the picture.`,instance:new wT},{separator:!0},{caption:`Show Grid`,mnemonic:`G`,shortcut:`Ctrl+G`,helpText:`Shows or hides the grid.`,instance:new lE},{caption:`Show Thumbnail`,mnemonic:`h`,helpText:`Shows or hides the thumbnail view of the picture.`,instance:new Cb}]},{caption:`View Bitmap`,mnemonic:`V`,shortcut:`Ctrl+F`,helpText:`Displays the entire picture.`,instance:new aE},uE]},vT,CT,yw],fE=[xC,SC,CC,wC,TC,{separator:!0},EC,ew,{separator:!0},{...hT,mnemonic:`R`},gT,_T],pE={books:[],topics:[]};function mE(e){return typeof e==`string`?e:e.map(e=>typeof e==`string`?e:e.term).join(``)}function hE(e){switch(e.kind){case`paragraph`:return[mE(e.text)];case`steps`:return e.steps.flatMap((t,n)=>[e.steps.length>1?`${n+1} ${mE(t.text)}`:mE(t.text),...(t.more??[]).map(mE),...(t.bullets??[]).map(mE)]);case`bullets`:return e.items.map(mE);case`note`:return[e.heading,...e.items.map(mE)];case`keys`:return e.rows.map(({keys:e,action:t})=>`${e}	${mE(t)}`)}}function gE(e){return[e.heading??e.title,...e.body.flatMap(hE)]}function _E(e){return e.body.flatMap(e=>{switch(e.kind){case`paragraph`:return[e.text];case`steps`:return e.steps.flatMap(e=>[e.text,...e.more??[],...e.bullets??[]]);case`bullets`:case`note`:return[...e.items];case`keys`:return e.rows.map(e=>e.action)}}).flatMap(e=>typeof e==`string`?[]:e.flatMap(e=>typeof e==`string`?[]:e.popup))}function vE(e,t){return e.topics.find(e=>e.id===t)}function yE(e,t){return t.map(t=>vE(e,t)).filter(e=>!!e).sort((e,t)=>bE(e.title,t.title))}function bE(e,t){let n=e.toLocaleLowerCase().localeCompare(t.toLocaleLowerCase());return n===0?e===t?0:e>t?-1:1:n}function xE(e){e.length>0&&e.at(-1)!==``&&e.push(``)}function SE(e,t){for(let n of t)e.push(n),xE(e)}function CE(e){return`	${mE(e)}`}function wE(e,t){t.forEach((n,r)=>{t.length===1?SE(e,[n.text,...n.more??[]].map(CE)):e.push(`${r+1}	${mE(n.text)}`,...(n.more??[]).map(CE)),SE(e,(n.bullets??[]).map(CE)),(r===0||r===t.length-1)&&xE(e)})}function TE(e,t){switch(t.kind){case`paragraph`:SE(e,[mE(t.text)]);break;case`steps`:wE(e,t.steps);break;case`bullets`:SE(e,t.items.map(CE));break;case`note`:SE(e,[t.heading,...t.items.map(CE)]);break;case`keys`:e.push(...hE(t)),xE(e)}}function EE(e){return[...e.popup,``,``].join(`\r
`)}function eD(e,t,n){let r=n.toLocaleLowerCase();for(let n=1;n<=e.length;n++){let i=(t+n)%e.length;if(e[i].toLocaleLowerCase().startsWith(r))return i}}function tD(e,t,n){let r=Math.max(0,n-5);return e<t?e:e>=t+5?Math.min(e-5+1,r):Math.min(t,r)}function nD(e){return`entries`in e}function rD(e,t){let n=[],r=(i,a,o)=>{i.forEach((i,s)=>{let c=a?`${a}.${s}`:`${s}`;if(nD(i)){let e=t.has(c);n.push({id:c,level:o,caption:i.title,open:e}),e&&r(i.entries,c,o+1)}else n.push({id:c,level:o,caption:i.caption??vE(e,i.topic)?.title??i.topic,topic:i.topic,open:!1})})};return r(e.books,``,1),n}function iD(e,t){let n=e.books,r;for(let e of t.split(`.`).map(Number)){let t=n[e];r=t&&nD(t)?t:void 0,n=r?.entries??[]}return n.flatMap((n,r)=>nD(n)?[`${t}.${r}`,...iD(e,`${t}.${r}`)]:[])}function aD(e){return e?.topic?`Display`:e?.open?`Close`:`Open`}function oD(e,t,n){let r=Math.max(0,n-15);return e<t?e:e>=t+15?Math.min(e-15+1,r):Math.min(t,r)}function sD(e,t,n,r=!1){let i=e[t].level,a=t;for(;e[a+1]&&e[a+1].level>i;)a++;let o=oD(a,n,e.length);return r||o===n?o:Math.min(o,t)}function cD(e,t){let n=rD(e,t.expanded).findIndex(e=>e.id===t.selected);return n>=0&&n<t.top?{...t,top:n}:t}function lD(e,t,n){let r=n.expanded??t.expanded,i=n.selected??t.selected,a=rD(e,r),o=Math.max(0,a.findIndex(e=>e.id===i)),s=t.button;n.button===`row`?s=aD(a[o]):n.button&&(s=n.button);let c=n.opened?a.findIndex(e=>e.id===n.opened):-1,l=c>=0?sD(a,c,t.top,n.toEnd):oD(o,t.top,a.length);return{expanded:r,selected:a[o]?.id,button:s,topicLine:n.topicLine??!!a[o]?.topic,top:l}}function uD(e,t,n){let r=new Set(e);return t.forEach(e=>n?r.add(e):r.delete(e)),r}function dD(e,t,n){if(n.topic)return{state:function(e,t){let n=cD(e,t);return n===t?t:{...n,topicLine:!1}}(e,t),display:n.topic};let r=!n.open;return{state:lD(e,t,{expanded:uD(t.expanded,[n.id],r),button:r?`Close`:`Open`,topicLine:r,opened:r?n.id:void 0})}}function fD(e,t,n,r=0){return n&&n.level>r?{state:lD(e,t,{selected:n.id,button:`row`})}:void 0}function pD(e,t,n,r,i={}){return{state:lD(e,t,{expanded:uD(t.expanded,r,!0),opened:n.id,...i})}}function mD(e,t,n,r){return{state:lD(e,t,{expanded:uD(t.expanded,[n.id],!1),button:r})}}function hD(e,t){let{level:n}=e[t];return e.slice(0,t).reverse().find(e=>e.level<n)}function gD(e,t,n){let r=iD(e,n.id),i=r.some(e=>!t.expanded.has(e));if(!n.open||i)return pD(e,t,n,[n.id,...r],{toEnd:i||function(e,t,n){return rD(e,t.expanded).findIndex(e=>e.id===n.id)<t.top}(e,t,n)})}function _D(e,t,n,r){switch(r){case`plus`:return n.open?void 0:pD(e,t,n,[n.id]);case`star`:return gD(e,t,n);case`minus`:return n.open?mD(e,t,n):void 0;case`open`:return t.button===`Open`?n.open?mD(e,t,n):pD(e,t,n,[n.id],{button:`Close`,topicLine:!0}):void 0;case`close`:return t.button===`Close`?mD(e,t,n,`Open`):void 0}}var vD={text:``,selected:-1,top:0};function yD(e,t){e.includes(t)||e.push(t)}function bD({entry:e,subentry:t}){return t?`${e}, ${t}`:e}function xD(e,t,n,r=!1,i=!1){if(e.length===0)return;if(i)return r&&t.selected!==0?SD(e,t,0):void 0;let a=e.length-1,o=Math.max(t.selected,0),s={ArrowDown:t.selected<0?0:o+1,ArrowUp:o-1,PageDown:o+16,PageUp:o-16,...r?{Home:0,End:a}:{}}[n];if(s===void 0)return;let c=Math.min(Math.max(s,0),a);return c===t.selected?void 0:SD(e,t,c)}function SD(e,t,n){let r=t.top;return n<r?r=n:n>=r+17&&(r=n-17+1),{text:bD(e[n]),selected:n,top:r}}function CD(e,{text:t,selected:n}){let r=t.trim().toLocaleLowerCase();if(!r)return{kind:`none`};let i=e[n],a=i&&bD(i).toLocaleLowerCase().startsWith(r)?i:void 0,o=e.find(e=>bD(e).toLocaleLowerCase()===r)??a;if(!o)return{kind:`not-found`};let s=function(e,t){if(t.topics.length>0||t.subentry!==void 0)return[...t.topics];let n=new Set;for(let r of e.slice(e.indexOf(t)+1)){if(r.subentry===void 0)break;r.topics.forEach(e=>n.add(e))}return[...n]}(e,o);return s.length===0?{kind:`none`}:s.length===1?{kind:`topic`,topic:s[0]}:{kind:`choose`,topics:s}}var wD=[`contents`,`index`,`find`];function TD(e,t){return wD[wD.indexOf(e)+(t?-1:1)]}var ED=18;function eO({x:e,y:t}){return{x:e,y:t-ED}}var tO={x:200,y:50},nO={x:153,y:249};function rO(e){return e?{width:443,height:443}:{width:434,height:428}}function iO(e,t,n){let r={Open:`O`,Close:`l`,Display:`D`},i=e===`contents`?t:`Display`;return[{caption:i,mnemonic:r[i],disabled:e===`contents`&&!n},{caption:`Print...`,mnemonic:`P`,disabled:e!==`contents`||!n}]}var aO=`paint.helpTopicsTab`;function oO(e=D()){try{let t=e?.getItem(aO);return wD.find(e=>e===t)??`contents`}catch{return`contents`}}function sO(e,t=D()){try{t?.setItem(aO,e)}catch{}}var cO={x:27,y:126},lO={width:294,height:238},uO=54,dO={place:{x:510,y:59},width:281,maxHeight:508,textTop:46,textBottom:6};function fO(e,t=1/0,n=1){let r=hO(n)+dO.textBottom;return Math.max(r,Math.min(r+e,dO.maxHeight,t))}var pO=65;function mO(e){let t=Math.max(1,Math.floor((e-12)/pO));return Math.ceil(3/t)}function hO(e){return dO.textTop+21*(e-1)}var gO={width:112,height:27},_O=22;function vO(e,t){return as(e,t,_O)}function yO(e,t,n){return cs(e,t,n,gO)}function bO(e,t,n){return e<0?t:n}function xO(e,t,n){let r=(e,t,n,r,i)=>e===`left`||e===`top`?r-t:e===`right`||e===`bottom`?r+i-t-n:0;return{x:r(n.horizontal,e.x,e.width,t.x,t.width),y:r(n.vertical,e.y,e.height,t.y,t.height)}}function SO({horizontal:e,vertical:t}){return e===`middle`?{top:1,bottom:-1,middle:0}[t]:0}function CO(e,t){return yO(e.box,e.handle,us(e.box,e.handle,e.by,t))}function wO(e,t){return{x:Math.max(t.x,Math.min(e.x,t.x+t.width-e.width)),y:Math.max(t.y,Math.min(e.y,t.y+t.height-e.height))}}var TO=`paint.helpTopicsPlace`;function EO(e=D()){try{let{x:t,y:n}=JSON.parse(e?.getItem(`paint.helpTopicsPlace`)??``)??{};return Number.isInteger(t)&&Number.isInteger(n)?{x:t,y:n}:void 0}catch{}}function ek(e,t=D()){try{t?.setItem(TO,JSON.stringify(e))}catch{}}function tk(e,t){return t&&(t.x!==e?.x||t.y!==e.y)?t:void 0}function nk(e,t,n){return wO({...e??rk(t),...n},t)}function rk(e){let t=eO(tO);return{x:e.x+t.x,y:e.y+t.y}}function ik(e){return e.length>1?e.slice(0,-1):void 0}function ak(e,t){let n=e.indexOf(t);return e.slice(0,n<0?e.length:n).some(e=>!e.disabled&&!e.hasAttribute?.(`aria-disabled`)&&(e.localName===`input`||e.localName===`paint-button`||(e.tabIndex??-1)>=0))}function ok(e){return e===0}function sk(e){ok(e.button)||e.preventDefault()}function ck(e,t,n,r){if(n===0)return;let i=Math.max(t,0),a=n-1,o={ArrowDown:i+1,ArrowUp:i-1,PageDown:i+r,PageUp:i-r,Home:0,End:a}[e];return o===void 0?void 0:Math.min(Math.max(o,0),a)}function lk(e,t,n){return Math.min(Math.max(e,t-n+1),t)}var uk=1500,dk=1e3;function fk(e,t,n,r=uk){return{text:(e&&n-e.time<=r?e.text:``)+t.toLowerCase(),time:n}}var pk={across:2,along:2};function mk(e,t,n){return Math.round(e*t/n)}function hk(e,t,n,r){let i={position:e/r,visible:Math.floor(t/r),content:Math.ceil(n/r)};return n>t&&e>=n-t-.5?{...i,position:gk(i)}:i}function gk({visible:e,content:t}){return Math.max(0,t-e)}function _k(e,t){let n=gk(t);return Number.isFinite(e)?Math.min(n,Math.max(0,Math.round(e))):e>0?n:0}function vk(e,t){let n=gk(t);if(n===0||e<8)return;let r=Math.max(8,mk(e,t.visible,t.content)),i=_k(t.position,t);return{offset:mk(e-r,i,n),length:r}}function yk({visible:e}){return Math.max(1,Math.floor(e/4))}function bk(e){return 4*yk(e)}function xk(e,t,n){return t===1?e*16:t===2?e*Math.max(16,n-16):e}function Sk(e,{position:t,maxPosition:n}){return e>0?Math.ceil(t)<n:e<0&&Math.floor(t)>0}function Ck(e,t){let n=[e,t];if(n.some(({moved:e})=>e!==0)){let n=({asked:e,moved:t})=>Math.abs(e-t)<1?e-t:0;return{prevents:!0,remainder:{x:n(e),y:n(t)}}}return n.every(({asked:e})=>Math.abs(e)<1)&&n.some(e=>Sk(e.asked||e.delta,e))?{prevents:!0,remainder:{x:e.asked,y:t.asked}}:{prevents:!1,remainder:{x:0,y:0}}}var wk=100,Tk=3;function Ek(e,{top:t,visible:n,count:r,left:i,step:a=1},o){if(e.ctrlKey||e.deltaY===0)return i;let s=function(e,t,n){return t===1?e/Tk:t===2?e*n/3:e/wk}(e.deltaY,e.deltaMode,n/a-1)*3,c=Math.sign(i)===Math.sign(s)?i:0,l=function(e,t,n,r){let i=Math.min(Math.max(e+Math.trunc(n),0),Math.max(t,0)),{prevents:a,remainder:o}=Ck({asked:0,delta:0,moved:0,position:0,maxPosition:0},{asked:n,delta:r,moved:i-e,position:e,maxPosition:t});return{position:i,prevents:a,remainder:o.y}}(t/a,(r-n)/a,c+s,s);return l.position*a!==t&&o(l.position*a),l.prevents&&e.preventDefault(),l.remainder}var eA,tA=o`
  .list-frame {
    box-sizing: border-box;
    border: 2px solid transparent;
    background: ${ev}, white;
    background-repeat: no-repeat;
    background-origin: border-box;
    background-clip: border-box;
    color: black;
    display: flex;
    overflow: hidden;
  }

  .list-frame:focus {
    outline: none;
  }

  .list-inside {
    position: relative;
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }

  .list-frame paint-scroll-bar {
    width: 16px;
    flex: none;
  }

  .list-frame .row {
    box-sizing: border-box;
    height: 13px;
    line-height: 13px;
    padding-left: 3px;
    white-space: nowrap;
    border: 1px solid transparent;
    border-left-width: 0;
    border-right-width: 0;
  }

  .list-frame .row.selected {
    background-color: var(--highlight);
    color: var(--highlight-text);
  }

  /*
   * The dots as a pattern of 2 by 2 pixels from the row's corner, the
   * corner's colour (black) at the corner, under a fill of the row's own
   * colour inside the border.
   */
  .list-frame:focus .row.focused {
    --focus-fill: white;
    --focus-dot: white;
    --focus-corner: black;
    border-left-width: 1px;
    border-right-width: 1px;
    padding-left: 2px;
    background-image:
      linear-gradient(var(--focus-fill), var(--focus-fill)),
      repeating-conic-gradient(
        var(--focus-dot) 0 25%,
        var(--focus-corner) 0 50%
      );
    background-size:
      auto,
      2px 2px;
    background-origin: padding-box, border-box;
    background-clip: padding-box, border-box;
  }

  .list-frame:focus .row.focused.selected {
    --focus-fill: var(--highlight);
    --focus-dot: rgb(255 255 127);
  }
`;function nA({clientX:e,clientY:t},{left:n,top:r,right:i,bottom:a}){return e>=n&&e<i&&t>=r&&t<a}function rA(e,t,n){return e===`pointerup`&&t&&!n}var iA=class extends _{static get styles(){return o`
      :host,
      * {
        box-sizing: border-box;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the line inside the white
       * one, above and left, is the light edge colour; the grey line below
       * and right covers the corners it shares with it. With the focus it
       * lies one line further in; held, the button has none.
       */
      :host {
        display: inline-block;

        background-color: var(--button-face);
        color: var(--button-text);

        border: 1px solid var(--button-light);
        border-right-color: var(--button-darker);
        border-bottom-color: var(--button-darker);
        box-shadow: inset 1px 1px var(--button-face-light);

        width: 75px;
        height: 23px;

        /* A finger on it is followed, see pressByFinger(). */
        touch-action: none;
      }

      div.inline-border {
        width: 100%;
        height: 100%;

        padding: 2px;

        border: 1px solid transparent;
        border-right-color: var(--button-dark);
        border-bottom-color: var(--button-dark);
      }

      div.focus-border {
        display: flex;
        align-items: center;
        justify-content: center;

        width: 100%;
        height: 100%;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the default button (the
       * attribute "default", see setDefaultButton()) has the black outer
       * line of a focused one, without the dotted rectangle. Inside the black
       * line, white above and left and 808080 below and right, the white
       * covering the corners they share; inside the white line, above and
       * left, the light edge colour, under the 808080.
       */
      :host(:focus),
      :host([default]) {
        border-color: var(--button-darker);
        border-right-width: 2px;
        border-bottom-width: 2px;
        outline: none;
        box-shadow:
          inset 1px 1px var(--button-light),
          inset -1px -1px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      :host(:focus) div.inline-border,
      :host([default]) div.inline-border {
        border-color: transparent;

        padding-right: 1px;
        padding-bottom: 1px;
      }

      :host(:focus) div.focus-border {
        border: 1px dotted var(--button-text);
      }

      /*
       * Measured in Windows 95 Paint at True Color: held, by the mouse or by
       * the space bar, the button has the black outer line and inside it one
       * line of 808080 on all four sides; the caption lies one pixel further
       * right and down, the dotted rectangle stays where it was. A button
       * that loses the focus while the mouse button is held on it is drawn
       * at rest.
       *
       * A finger draws it the same way, see pressByFinger(): pushed while it
       * lies on the button that has the focus, at rest while it is off it.
       */
      :host(:focus:active:hover:not([touch])),
      :host(:focus[touch='in']),
      :host([pushed]) {
        border-color: var(--button-darker);
        border-right-width: 1px;
        border-bottom-width: 1px;
        box-shadow: none;
      }

      :host(:focus:active:hover:not([touch])) div.inline-border,
      :host(:focus[touch='in']) div.inline-border,
      :host([pushed]) div.inline-border {
        border-color: var(--button-dark);
        box-shadow: none;

        padding-right: 2px;
        padding-bottom: 2px;
      }

      /*
       * Room of two pixels above and left of the centred caption and none
       * below and right moves it by one whole pixel each way.
       */
      :host(:focus:active:hover:not([touch])) div.focus-border,
      :host(:focus[touch='in']) div.focus-border,
      :host([pushed]) div.focus-border {
        padding: 2px 0 0 2px;
      }

      path {
        color: currentColor;
      }

      ::slotted(.mnemonic) {
        text-decoration: underline;
      }
    `}get spaceHeld(){return this.hasAttribute(`pushed`)}constructor(){super(),this.pressLost=!1,this.addEventListener(`keydown`,e=>{[`Enter`,`NumpadEnter`].includes(e.code)?(e.preventDefault(),this.forgetSpace(),this.dispatchEvent(new MouseEvent(`click`))):e.code===`Space`&&(e.preventDefault(),this.toggleAttribute(`pushed`,!this.matches(`:active`)))}),this.addEventListener(`keyup`,e=>{e.code===`Space`&&this.spaceHeld?(e.preventDefault(),this.forgetSpace(),this.dispatchEvent(new MouseEvent(`click`))):pn(e.key)&&this.forgetSpace()}),this.addEventListener(`blur`,()=>{this.forgetSpace(),this.pressLost=this.matches(`:active`)||this.touchId!==void 0}),this.addEventListener(`pointerdown`,e=>{(e.pointerType!==`touch`||this.touchId===void 0)&&(this.pressLost=fn(this.getRootNode(),this),this.pressByFinger(e))}),this.addEventListener(`pointermove`,e=>this.followFinger(e)),this.addEventListener(`touchmove`,e=>{this.touchId!==void 0&&e.preventDefault()},{passive:!1});for(let e of[`pointerup`,`pointercancel`,`lostpointercapture`])this.addEventListener(e,e=>this.releaseFinger(e));this.addEventListener(`click`,e=>{this.pressLost&&e.isTrusted&&e.stopImmediatePropagation(),this.pressLost=!1},{capture:!0})}pressByFinger(e){e.pointerType===`touch`&&e.button===0&&this.touchId===void 0&&(e.preventDefault(),this.touchId=e.pointerId,this.setPointerCapture?.(e.pointerId),this.pressLost||this.focus(),this.followFinger(e))}followFinger(e){if(e.pointerId===this.touchId){let t=nA(e,this.getBoundingClientRect());this.setAttribute(`touch`,t?`in`:`out`)}}releaseFinger(e){if(e.pointerId!==this.touchId)return;this.followFinger(e);let t=rA(e.type,this.getAttribute(`touch`)===`in`,this.pressLost);this.touchId=void 0,this.removeAttribute(`touch`),e.type!==`pointercancel`&&(t&&this.dispatchEvent(new MouseEvent(`click`)),this.pressLost=!1,o2())}disconnectedCallback(){super.disconnectedCallback(),s2(this.touchId,o2),this.touchId=void 0,this.removeAttribute(`touch`)}forgetSpace(){this.removeAttribute(`pushed`)}render(){return h` <div class="inline-border">
      <div class="focus-border">
        <slot></slot>
      </div>
    </div>`}};iA=N([v(`paint-button`)],iA);var aA=400,oA=60,q=class extends _{constructor(...e){super(...e),this.orientation=`vertical`,this.position=0,this.visible=0,this.content=0,this.frozen=!1,this.disabled=!1,this.length=0,this.resizeObserver=new ResizeObserver(([e])=>{let{width:t,height:n}=e.contentRect;this.length=Math.round(this.isVertical?n:t)}),this.onPointerDown=e=>{if(e.preventDefault(),e.button!==0||this.pressedPart||this.frozen||this.disabled)return;this.pointerId=e.pointerId,this.setPointerCapture(e.pointerId),this.pointer=this.getPointer(e);let t=this.getPart(this.pointer.along);if(this.pressedPart=t,t===`thumb`){let e=vk(this.trackLength,this.metrics);this.drag={pointer:this.pointer.along,offset:e?.offset??0,position:this.position}}else this.step(),this.repeatTimer=setTimeout(()=>this.repeat(),aA)},this.onPointerMove=e=>{this.pressedPart&&e.pointerId===this.pointerId&&(e.stopPropagation(),e.buttons&1?(this.pointer=this.getPointer(e),this.drag&&this.moveThumb(this.drag,this.pointer)):this.endPress())},this.onPointerUp=e=>{this.pressedPart&&e.pointerId===this.pointerId&&(e.stopPropagation(),this.endPress())},this.onKeyDown=e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||this.frozen||this.disabled)return;let t=function(e,t,n){let[r,i]=t?[`ArrowUp`,`ArrowDown`]:[`ArrowLeft`,`ArrowRight`],a={[r]:-yk(n),[i]:yk(n),PageUp:-bk(n),PageDown:bk(n),Home:-1/0,End:1/0};return e in a?_k(n.position+a[e],n):void 0}(e.key,this.isVertical,this.metrics);t!==void 0&&(e.preventDefault(),e.stopPropagation(),this.requestPosition(t))},this.onContextMenu=e=>{e.preventDefault()}}static get styles(){return o`
      :host {
        display: flex;
        background-color: var(--button-face);
        color: var(--button-text);
        touch-action: none;
      }

      :host([orientation='vertical']) {
        flex-direction: column;
        width: 16px;
      }

      :host([orientation='horizontal']) {
        height: 16px;
      }

      /* A bar that is used with the keyboard shows that it has the focus. */
      :host(:focus-visible) {
        outline: 1px dotted var(--button-text);
        outline-offset: -2px;
      }

      /*
       * Measured in Windows 95 Paint: the arrow buttons and the thumb are
       * raised. They are the button face with a light line along the top
       * and the left of their inner edge, a dark one along the bottom and
       * the right, and the darkest color along the bottom and the right of
       * their outer edge. The outer edge is the light edge colour along the
       * top and the left (at True Color). The bottom and the right reach
       * into the corners.
       */
      div.button,
      div.thumb {
        box-sizing: border-box;
        background-color: var(--button-face);
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-light);
      }

      div.button {
        flex: none;
        overflow: hidden;
      }

      :host([orientation='vertical']) div.button {
        width: 16px;
      }

      :host([orientation='horizontal']) div.button {
        height: 16px;
      }

      /*
       * Measured in Windows 95 Paint: a button that is held down is flat
       * with a dark line around it, and its arrow lies one pixel further
       * right and one further down.
       */
      div.button.pressed {
        box-shadow: inset 0 0 0 1px var(--button-dark);
      }

      div.button.pressed svg {
        transform: translate(1px, 1px);
      }

      /*
       * A grey arrow with a light copy one pixel right of and below it, as
       * the measured picture of a disabled list's bar shows.
       */
      :host([disabled]) svg {
        fill: var(--button-dark);
      }

      svg path.emboss {
        fill: var(--button-light);
        transform: translate(1px, 1px);
      }

      svg {
        display: block;
        width: 16px;
        height: 16px;
        fill: currentColor;
        shape-rendering: crispEdges;
      }

      /*
       * The track is a chessboard of single pixels in the button face and
       * the light color. Measured in Windows 95 Paint: in both bars, the
       * light color lies on the pixels whose column and row on the screen
       * add up to an even number. Here the columns and rows are counted in
       * the window of the browser.
       */
      div.track {
        flex: 1;
        position: relative;
        min-width: 0;
        min-height: 0;
        background-image: conic-gradient(
          var(--button-face) 25%,
          var(--button-light) 0 50%,
          var(--button-face) 0 75%,
          var(--button-light) 0
        );
        background-size: 2px 2px;
        background-attachment: fixed;
      }

      div.thumb,
      div.held-track {
        position: absolute;
      }

      :host([orientation='vertical']) div.thumb,
      :host([orientation='vertical']) div.held-track {
        left: 0;
        width: 100%;
      }

      :host([orientation='horizontal']) div.thumb,
      :host([orientation='horizontal']) div.held-track {
        top: 0;
        height: 100%;
      }

      /*
       * Measured in Windows 95 Paint: the part of the track that is held
       * down, from the thumb to the end of the track, shows the chessboard
       * in the darkest color where it is light otherwise, and in the dark
       * color where it has the button face.
       */
      div.held-track {
        background-image: conic-gradient(
          var(--button-dark) 25%,
          var(--button-darker) 0 50%,
          var(--button-dark) 0 75%,
          var(--button-darker) 0
        );
        background-size: 2px 2px;
        background-attachment: fixed;
      }
    `}get isVertical(){return this.orientation===`vertical`}get metrics(){let{position:e,visible:t,content:n}=this;return{position:e,visible:t,content:n}}get arrowLength(){return function(e){return Math.max(0,Math.min(16,Math.floor(e/2)))}(this.length)}get trackLength(){return Math.max(0,this.length-2*this.arrowLength)}get thumb(){if(this.frozen||this.disabled)return;let e=vk(this.trackLength,this.metrics);return e&&this.dragOffset!==void 0?{...e,offset:this.dragOffset}:e}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`scrollbar`),this.tabIndex=0,this.resizeObserver.observe(this),this.addEventListener(`keydown`,this.onKeyDown),this.addEventListener(`pointerdown`,this.onPointerDown),this.addEventListener(`pointermove`,this.onPointerMove),this.addEventListener(`pointerup`,this.onPointerUp),this.addEventListener(`pointercancel`,this.onPointerUp),this.addEventListener(`lostpointercapture`,this.onPointerUp),this.addEventListener(`contextmenu`,this.onContextMenu)}disconnectedCallback(){super.disconnectedCallback(),this.resizeObserver.disconnect(),this.endPress()}updated(e){e.has(`orientation`)&&this.setAttribute(`aria-orientation`,this.orientation),this.setAttribute(`aria-valuemin`,`0`),this.setAttribute(`aria-valuemax`,`${gk(this.metrics)}`),this.setAttribute(`aria-valuenow`,`${_k(this.position,this.metrics)}`)}render(){let e=this.isVertical;return h`
      ${this.renderButton(`start`,e?`M7,6h1v1h1v1h1v1h1v1H4V9h1V8h1V7h1z`:`M8,4h1v7H8V10H7V9H6V8H5V7h1V6h1V5h1z`)}
      <div class="track">${this.renderHeldTrack()} ${this.renderThumb()}</div>
      ${this.renderButton(`end`,e?`M4,6h7v1h-1v1H9v1H8v1H7V9H6V8H5V7H4z`:`M6,4h1v1h1v1h1v1h1v1H9v1H8v1H7v1H6z`)}
    `}renderButton(e,t){let n=E({[this.isVertical?`height`:`width`]:`${this.arrowLength}px`});return h`
      <div class="button ${this.pressedPart===e&&this.isPressOver(e)?`pressed`:``}" style="${n}">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          ${this.disabled?rt`<path class="emboss" d="${t}" />`:g}
          <path d="${t}" />
        </svg>
      </div>
    `}renderThumb(){let{thumb:e}=this;return e?h`<div
      class="thumb"
      style="${E(this.getTrackSpan(e.offset,e.length))}"
    ></div>`:h``}renderHeldTrack(){let{pressedPart:e,thumb:t}=this;return!t||e!==`track-before`&&e!==`track-after`||!this.isPressOver(e)?h``:h`<div class="held-track" style="${E(e===`track-before`?this.getTrackSpan(0,t.offset):this.getTrackSpan(t.offset+t.length,this.trackLength-t.offset-t.length))}"></div>`}getTrackSpan(e,t){return this.isVertical?{top:`${e}px`,height:`${t}px`}:{left:`${e}px`,width:`${t}px`}}getPart(e){let{arrowLength:t}=this;if(e<t)return`start`;if(e>=this.length-t)return`end`;let n=vk(this.trackLength,this.metrics),r=n?function(e,t){return e<t.offset?-1:+(e>=t.offset+t.length)}(e-t,n):0;return r===0?n?`thumb`:`track-after`:r<0?`track-before`:`track-after`}isPressOver(e){let{pointer:t}=this;return t?t.across>=0&&t.across<16&&t.along>=0&&t.along<this.length&&this.getPart(t.along)===e:!1}getPointer({clientX:e,clientY:t}){let{left:n,top:r}=this.getBoundingClientRect(),i=e-n,a=t-r;return this.isVertical?{along:a,across:i}:{along:i,across:a}}repeat(){this.step(),this.repeatTimer=setTimeout(()=>this.repeat(),oA)}step(){let{pressedPart:e}=this;if(!e||!this.isPressOver(e))return;let t=e===`start`||e===`end`?this.arrowStep??yk(this.metrics):this.pageStep??bk(this.metrics),n=e===`start`||e===`track-before`;this.requestPosition(this.position+(n?-t:t))}moveThumb(e,t){let n=vk(this.trackLength,this.metrics);if(!n)return;let r=pk.across*16,i=pk.along*16;if(!(t.across>=-r&&t.across<16+r&&t.along>=-i&&t.along<this.length+i)){this.dragOffset=e.offset,this.restorePosition(e.position);return}let a=this.trackLength-n.length,o=e.offset+t.along-e.pointer;this.dragOffset=Math.min(a,Math.max(0,Math.round(o))),this.dragOffset===e.offset?this.restorePosition(e.position):this.requestPosition(function(e,t,n,r){let i=t-n;return i<=0?0:mk(Math.min(i,Math.max(0,e)),gk(r),i)}(this.dragOffset,this.trackLength,n.length,this.metrics))}endPress(){clearTimeout(this.repeatTimer),this.repeatTimer=void 0,this.pressedPart=void 0,this.pointer=void 0,this.drag=void 0,this.dragOffset=void 0;let{pointerId:e}=this;this.pointerId=void 0,e!==void 0&&this.hasPointerCapture(e)&&this.releasePointerCapture(e)}requestPosition(e){this.restorePosition(_k(e,this.metrics))}restorePosition(e){e!==this.position&&this.dispatchEvent(new CustomEvent(`scroll-position`,{detail:e}))}};N([y({reflect:!0})],q.prototype,`orientation`,void 0),N([y({attribute:!1})],q.prototype,`position`,void 0),N([y({attribute:!1})],q.prototype,`visible`,void 0),N([y({attribute:!1})],q.prototype,`content`,void 0),N([y({type:Boolean,reflect:!0})],q.prototype,`frozen`,void 0),N([y({type:Boolean,reflect:!0})],q.prototype,`disabled`,void 0),N([y({attribute:!1})],q.prototype,`arrowStep`,void 0),N([y({attribute:!1})],q.prototype,`pageStep`,void 0),N([b()],q.prototype,`length`,void 0),N([b()],q.prototype,`pressedPart`,void 0),N([b()],q.prototype,`pointer`,void 0),N([b()],q.prototype,`dragOffset`,void 0),q=N([v(`paint-scroll-bar`)],q);var sA=10,cA=9,lA=3,uA=class extends _{constructor(...e){super(...e),this.topics=[],this.place={x:0,y:0},this.selected=0,this.top=0,this.width=lO.width,this.wheelLeft=0,this.measureLater=()=>{let e=this.shadowRoot?.querySelector(`paint-window`);e&&(this.fitTitles(e,e.position),this.requestUpdate())},this.onWheel=e=>{this.wheelLeft=Ek(e,{top:this.top,visible:sA,count:this.topics.length,left:this.wheelLeft},e=>this.top=e)}}static get styles(){return[tA,o`
        paint-window {
          position: absolute;
          top: 0;
          left: 0;
          box-sizing: border-box;
          z-index: calc(var(--z-index-menu) - 1);
        }

        .content {
          position: relative;
          line-height: 13px;
        }

        .content > * {
          position: absolute;
        }

        .line {
          left: 11px;
          top: 9px;
          white-space: nowrap;
        }

        .list-frame {
          left: 11px;
          top: 33px;
          height: 135px;
        }

        /* A wider text is cut at the edges, whatever the font. */
        paint-button {
          white-space: nowrap;
          overflow: hidden;
          top: 179px;
          width: 75px;
          height: 23px;
        }

        span.mnemonic {
          text-decoration: underline;
        }

        /*
         * Measured in Windows 95: the dotted rectangle of the focused
         * row alternates ffff7f with the navy of the selection, ffff7f
         * at its top left corner, over a row that is navy to its edges;
         * none while Display or Cancel has the focus (2 of 2).
         */
        .list-frame:focus .row.focused.selected {
          --focus-corner: rgb(255 255 127);
          --focus-dot: var(--highlight);
        }
      `]}connectedCallback(){super.connectedCallback(),document.fonts?.addEventListener(`loadingdone`,this.measureLater)}disconnectedCallback(){super.disconnectedCallback(),document.fonts?.removeEventListener(`loadingdone`,this.measureLater)}measureWidth(){let e=this.shadowRoot?.querySelector(`.list-inside`);return function(e){return Math.max(lO.width,Math.ceil(e)+uO)}(e?function(e,t){return eA??=document.createElement(`canvas`).getContext(`2d`),function(e,t,n){e&&(e.font=[t.fontStyle,t.fontWeight,t.fontSize,t.fontFamily].join(` `));let r=Number.parseFloat(t.fontSize)/2,i=Math.max(0,Number.parseFloat(t.letterSpacing)||0);return n.reduce((t,n)=>{let a=n.replace(/[ \t\n\r]+/g,` `).replace(/^ | $/g,``),o=[...a].length,s=e?e.measureText(a).width:o*r;return Math.max(t,s+o*i)},0)}(eA,getComputedStyle(e),t)}(e,this.topics.map(e=>e.title)):0)}fitTitles(e,t){this.measuredTitles=this.topics.map(e=>e.title).join(`
`),this.width=this.measureWidth(),e.position=function(e,t,n){let r=n.x+n.width-t,i=n.y+n.height-lO.height;return{x:Math.max(n.x,Math.min(e.x,r)),y:Math.max(n.y,Math.min(e.y,i))}}(t,this.width,ca(this))}firstUpdated(e){super.firstUpdated(e);let t=this.shadowRoot?.querySelector(`paint-window`);t&&t.updateComplete.then(async()=>{this.fitTitles(t,this.place),this.requestUpdate(),await this.updateComplete,this.shadowRoot?.querySelector(`.list-frame`)?.focus({preventScroll:!0})})}willUpdate(e){super.willUpdate(e);let t=this.shadowRoot?.querySelector(`paint-window`),n=this.topics.map(e=>e.title).join(`
`);e.has(`topics`)&&this.measuredTitles!==void 0&&n!==this.measuredTitles&&t&&this.fitTitles(t,t.position)}updated(e){super.updated(e),this.markDefaultButton()}markDefaultButton(){this.shadowRoot&&sn(this.shadowRoot)}close(e){this.dispatchEvent(new CustomEvent(`help-choose`,{detail:e}))}display(){this.close(this.topics[this.selected]?.id)}onWindowMouseDown(e){let t=e.currentTarget;if(!ak(e.composedPath(),t)){e.preventDefault();let t=this.shadowRoot;t?.activeElement||t?.querySelector(`.list-frame`)?.focus()}}onKeyDown(e){let t=e.composedPath()[0];if(e.stopPropagation(),e.key===`Escape`)e.preventDefault(),this.close();else if(e.key===`Enter`&&t.localName!==`paint-button`||e.altKey&&mn(e)===`d`)e.preventDefault(),this.display();else if(e.key===`Tab`){e.preventDefault();let t=this.shadowRoot;Tt([...t?.querySelectorAll(`.list-frame, paint-button[tabindex="0"]`)??[]],t?.activeElement,e.shiftKey?-1:1)?.focus()}else t.classList.contains(`list-frame`)&&this.onListKey(e)}onListKey(e){let t=!e.ctrlKey&&!e.altKey&&!e.metaKey,n=ck(e.key,this.selected,this.topics.length,cA),r=n===void 0&&t&&e.key.length===1;if(r)this.search=fk(this.search,e.key,e.timeStamp),n=function(e,t,n){let r=n.charAt(0),i=n.length>1&&[...n].every(e=>e===r),a=i?r:n,o=i?t+1:0;for(let t=0;t<e.length;t++){let n=(o+t)%e.length;if(e[n].toLowerCase().startsWith(a))return n}}(this.topics.map(e=>e.title),this.selected,this.search.text);else if(n===void 0)return;if(e.preventDefault(),n===void 0)return;let i=r?lk(this.top,n,sA):function(e,t,n,r){return n===t?void 0:lk(e,n,r)}(this.top,this.selected,n,sA);i!==void 0&&(this.selected=n,this.top=i)}renderScrollBar(){return this.topics.length<=sA?h``:h`<paint-scroll-bar
      orientation="vertical"
      .position="${this.top}"
      .visible="${sA}"
      .content="${this.topics.length}"
      .arrowStep="${1}"
      .pageStep="${cA}"
      @scroll-position="${e=>this.top=Math.round(e.detail)}"
    ></paint-scroll-bar>`}render(){let{width:e}=this,{height:t}=lO,n=function(e){let t=Math.max(0,e-295);return{list:267+t,display:125+t,cancel:206+t}}(e),r=this.shadowRoot?.querySelector(`paint-window`)?.position??this.place;return h`<paint-window
      modeless
      help
      close
      caption="Topics Found"
      style="${E({transform:`translate(${r.x}px, ${r.y}px)`,width:`${e}px`,height:`${t}px`})}"
      @close="${()=>this.close()}"
      @keydown="${this.onKeyDown}"
      @mousedown="${this.onWindowMouseDown}"
      @focusin="${this.markDefaultButton}"
    >
      <div
        class="content"
        style="${E({width:`${e-6}px`,height:`${t-25}px`})}"
      >
        <div class="line">Click a topic, then click Display.</div>
        <div
          class="list-frame"
          style="${E({width:`${n.list}px`})}"
          role="listbox"
          aria-label="Topics Found"
          aria-activedescendant="${F(this.topics[this.selected]?`topic-${this.selected}`:void 0)}"
          tabindex="0"
          @wheel="${this.onWheel}"
        >
          <div class="list-inside">
            ${this.topics.slice(this.top,this.top+sA).map((e,t)=>{let n=this.top+t;return h`<div
                  class="row ${n===this.selected?`selected focused`:``}"
                  id="topic-${n}"
                  role="option"
                  aria-selected="${n===this.selected}"
                  @pointerdown="${e=>{ok(e.button)&&(this.selected=n)}}"
                  @mousedown="${sk}"
                  @dblclick="${()=>this.display()}"
                >
                  ${e.title}
                </div>`})}
          </div>
          ${this.renderScrollBar()}
        </div>
        <paint-button
          style="${E({left:`${n.display-lA}px`})}"
          tabindex="0"
          @click="${()=>this.display()}"
          >${P(`Display`,`D`)}</paint-button
        >
        <paint-button
          style="${E({left:`${n.cancel-lA}px`})}"
          tabindex="0"
          @click="${()=>this.close()}"
          >Cancel</paint-button
        >
      </div>
    </paint-window>`}};N([y({attribute:!1})],uA.prototype,`topics`,void 0),N([y({attribute:!1})],uA.prototype,`place`,void 0),N([b()],uA.prototype,`selected`,void 0),N([b()],uA.prototype,`top`,void 0),N([b()],uA.prototype,`width`,void 0),uA=N([v(`paint-dialog-help-chooser`)],uA);function dA(e,t,n=!1){return n&&(t===`c`||e===`Insert`)?`copy`:{Escape:`close`,Tab:`next`,Enter:`activate`,ArrowDown:`line-down`,ArrowUp:`line-up`,PageDown:`page-down`,PageUp:`page-up`,Home:`start`,End:`end`}[e]??(t===void 0?void 0:{b:`back`,t:`topics`,o:`options`}[t])}function fA(e){return{ArrowLeft:{x:-9,y:0},ArrowRight:{x:9,y:0},ArrowUp:{x:0,y:-9},ArrowDown:{x:0,y:9}}[e]??{x:0,y:0}}function pA(e){return e.stopPropagation(),e.ctrlKey||e.metaKey||e.isComposing||[`F5`,`F12`,`Process`,`Shift`,`Control`,`Alt`,`AltGraph`,`Meta`].includes(e.key)?`drop`:(e.preventDefault(),function(e){return{Escape:`back`,Enter:`end`,ArrowLeft:`move`,ArrowRight:`move`,ArrowUp:`move`,ArrowDown:`move`}[e]??`drop`}(e.key))}function mA(e,t){if(!t?.mousePosition)return!1;let n=pA(e);if(n===`move`){let n=fA(e.key);t.position={x:t.position.x+n.x,y:t.position.y+n.y},t.moveWindow()}else n!==`drop`&&t.endTitleDrag(n===`back`);return!0}var hA=[`click`,`contextmenu`,`pointerdown`,`keydown`];function gA(e,{pointerId:t,pointerType:n,buttons:r}){return e!==void 0&&r===0&&(t===e||n===`mouse`)}function _A(e,t){let n=n=>{gA(e(),n)&&t()},r=()=>{document.visibilityState===`hidden`&&e()!==void 0&&t()},i=()=>{e()!==void 0&&t()};return document.addEventListener(`pointermove`,n,!0),document.addEventListener(`visibilitychange`,r),globalThis.addEventListener(`blur`,i),()=>{document.removeEventListener(`pointermove`,n,!0),document.removeEventListener(`visibilitychange`,r),globalThis.removeEventListener(`blur`,i)}}var vA=36,yA=211,bA=2,xA=12;function SA(e,t,n=0){return{line:15,page:Math.max(15,t-15),max:e>t?e-n-Math.ceil(t/2):0}}var CA,wA=15,TA=15,EA=[`pointerdown`,`mousedown`,`touchstart`,`click`,`dblclick`,`contextmenu`],J=class extends _{static{CA=this}static get styles(){return o`
      [slot='icon'] {
        display: flex;
      }

      /*
       * The blocked window shows the arrow all over it, also over its
       * frame, its terms and its text, see dropBlockedPress().
       */
      :host([blocked]) paint-window,
      :host([blocked]) paint-window * {
        cursor: default !important;
      }

      /* The frame held and moved shows the arrow, see followFrame(). */
      :host([plain-pointer]) paint-window,
      :host([plain-pointer]) paint-window * {
        cursor: default !important;
      }

      /* An arrow joined a corner: its double arrow, see stepFrame(). */
      :host([frame-pointer]) paint-window * {
        cursor: inherit !important;
      }

      /* The frame held, outside the window, see renderHoldRoom(). */
      .hold-room {
        position: absolute;
        top: 0;
        left: 0;
        display: none;
        z-index: calc(var(--z-index-menu) - 2);
      }

      :host([holding-frame]) .hold-room {
        display: block;
      }

      :host([plain-pointer]) .hold-room,
      :host([text-pointer]) .hold-room {
        cursor: default !important;
      }

      /* After an arrow, over the text area: its I-beam, see stepFrame(). */
      :host([text-pointer]) paint-window,
      :host([text-pointer]) paint-window * {
        cursor: text !important;
      }

      paint-window {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        /* Below the menus, which open over it, as the thumbnail. */
        z-index: calc(var(--z-index-menu) - 1);
        /*
         * A finger sizes the window by its frame, see pressFrame(), as that
         * of the thumbnail: the browser does not take its moves to scroll
         * or zoom the page.
         */
        touch-action: none;
      }

      /*
       * Measured in Windows 95 Paint: inside the frame a sunken edge, grey
       * and black above and left, the light edge colour and white below
       * and right.
       */
      .client {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-dark),
          inset -2px -2px var(--button-face-light),
          inset 2px 2px var(--button-darker);
        padding: 2px;
      }

      /*
       * The bar's black bottom line is the last row of its push buttons.
       */
      .bar {
        display: flex;
        flex-wrap: wrap;
        align-content: flex-start;
        flex: none;
        border-bottom: 1px solid var(--button-darker);
        background-color: var(--button-face);
      }

      /* A wider text is cut at the edges, whatever the font. */
      .bar button {
        box-sizing: border-box;
        width: 65px;
        height: 21px;
        white-space: nowrap;
        overflow: hidden;
        margin: 0;
        padding: 0;
        border: 0;
        font: inherit;
        color: var(--button-text);
        background-color: var(--button-face);
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
        /* A finger on it is followed, see pressBarByFinger(). */
        touch-action: none;
      }

      /*
       * A finger draws a button the same way, see pressBarByFinger():
       * pushed while it lies on it, at rest while it is off it. A press
       * that holds a pop-up pushes none, see holdPopup().
       */
      :host(:not([holding-popup])) .bar button:active:hover:not([data-touch]),
      .bar button[data-touch='in'] {
        box-shadow:
          inset 1px 1px var(--button-darker),
          inset -1px -1px var(--button-light),
          inset 2px 2px var(--button-dark);
        padding: 2px 0 0 2px;
      }

      .bar button:focus {
        outline: none;
      }

      .bar button:disabled {
        color: var(--disabled-text);
        text-shadow: 1px 1px var(--disabled-text-backdrop);
      }

      span.mnemonic {
        text-decoration: underline;
      }

      .area {
        position: relative;
        flex: 1;
        min-height: 0;
        display: flex;
        background-color: rgb(255 255 226);
        color: black;
      }

      .text {
        line-height: ${wA}px;
        flex: 1;
        min-width: 0;
        overflow: hidden;
        cursor: text;
      }

      .text:focus {
        outline: none;
      }

      /*
       * Measured in Windows 95 Paint: the text ends 19 rows below the last
       * line's baseline, whatever the last block is (11 topics), 18 below
       * the caption of Related Topics. The space is the body's padding
       * under the last line: the last block keeps no space of its own
       * below it.
       */
      .body {
        padding: 8px ${10}px ${TA}px 16px;
      }

      .body > :last-child > li:last-child,
      .body > :last-child > li:last-child > ul:last-child > li:last-child {
        margin-bottom: 0;
      }

      .body > table:last-child tr:last-child td {
        padding-bottom: 0;
      }

      .body > * {
        margin: 0;
      }

      .title,
      .heading {
        font-weight: bold;
      }

      .title {
        margin-bottom: 7px;
      }

      .heading {
        margin-top: 8px;
        margin-bottom: 5px;
      }

      p,
      li {
        margin: 0 0 3px;
      }

      ol,
      ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      li {
        position: relative;
        padding-left: 13px;
      }

      li::before {
        position: absolute;
        left: 0;
      }

      ol.steps > li {
        counter-increment: step;
      }

      ol.steps > li::before {
        content: counter(step);
        left: 1px;
      }

      ol.single > li::before {
        content: '';
        bottom: 4px;
        border: 4px solid transparent;
        border-left: 4px solid black;
        border-right-width: 0;
      }

      ul > li::before,
      ul.inner > li::before {
        content: '';
        width: 3px;
        height: 3px;
        background-color: black;
        bottom: 5px;
      }

      /*
       * Measured in Windows 95 Paint, with the text area from x 516: the
       * square of a bullet inside a step from x 544, 1 pixel left of the
       * step's text, and its text from x 555, 10 pixels right of the
       * square's left, its wrapped lines too; the bullets of a block (Tips)
       * have their square at x 532 and their text from x 545, as the list
       * items above.
       */
      ul.inner {
        margin-top: 3px;
      }

      ul.inner > li {
        padding-left: 10px;
      }

      ul.inner > li::before {
        left: -1px;
      }

      /*
       * Measured in Windows 95 Paint: a step's second paragraph starts at
       * the step text's left, its baseline 18 rows below the step's last
       * baseline, as here.
       */
      p.more {
        margin: 3px 0 0;
      }

      table.keys {
        border-collapse: collapse;
      }

      table.keys td {
        padding: 0 12px 3px 0;
        vertical-align: top;
      }

      /*
       * The underline is drawn as dashes of 2 pixels with gaps of 2, from
       * the term's first pixel, on the last row of its box: 2 rows below
       * the baseline in the application's font.
       */
      .term {
        color: rgb(0 128 0);
        cursor: pointer;
        background: linear-gradient(to right, currentColor 2px, transparent 0)
          left bottom / 4px 1px repeat-x;
      }

      .term:focus,
      .related:focus {
        outline: none;
        background-color: rgb(0 0 29);
        color: rgb(255 127 255);
      }

      /*
       * Measured in Windows 95 Paint: the line 15 rows below the last
       * line's baseline, from one column left of the text to 10 columns
       * from the text's right edge; the button's top 5 rows below the line,
       * the caption's baseline on the button's last row.
       */
      .rule {
        margin: 10px 0 0 -1px;
        border-top: 1px solid black;
        padding: 4px 0 0 1px;
        display: flex;
        align-items: flex-start;
        gap: 4px;
      }

      .rule span {
        position: relative;
        top: 1px;
      }

      .related {
        box-sizing: border-box;
        width: 12px;
        height: 12px;
        margin: 0;
        padding: 0;
        border: 0;
        background-color: var(--button-face);
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      paint-scroll-bar {
        width: 16px;
        flex: none;
      }

      .printed {
        display: none;
      }

      /*
       * Each printed topic of a book begins a page where the page around
       * the application lets the text run over pages, as the application's
       * own page does. Not measured: the measuring machine had no printer.
       */
      @media print {
        paint-window,
        .popup,
        .popup-shadow,
        paint-context-menu {
          display: none;
        }

        .printed {
          display: block;
          line-height: 15px;
          color: black;
          background-color: white;
        }

        .printed .body + .body {
          break-before: page;
        }
      }

      /*
       * Measured in Windows 95 Paint: a pop-up looks as the help windows of
       * the dialogs, but light yellow (255, 255, 226) inside; its lines lie
       * 15 pixels apart, 5 more between paragraphs.
       */
      .popup,
      .popup-shadow {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        z-index: calc(var(--z-index-menu) - 1);
      }

      .popup {
        border: 1px solid black;
        box-shadow: inset 0 0 0 1px rgb(192 192 192);
        background-color: rgb(255 255 226);
        color: black;
        padding: 7px 0 0 18px;
        line-height: 15px;
        white-space: nowrap;
      }

      .popup p {
        margin: 0 0 5px;
        white-space: pre;
      }

      .popup-shadow {
        background-image: conic-gradient(
          transparent 0 25%,
          black 0 50%,
          transparent 0 75%,
          black 0
        );
        background-size: 2px 2px;
      }
    `}connectedCallback(){super.connectedCallback(),document.fonts?.addEventListener(`loadingdone`,this.measureLater),this.stopListening=h1(this,e=>this.onPress(e)),this.stopWatchingHold=_A(()=>this.sizing?.pointerId??this.getWindow()?.getTitlePointer()??this.titleLetGo,()=>{this.letGoOfFrame(),this.getWindow()?.endTitleDrag(!1),this.titleLetGo=void 0}),document.addEventListener(`pointerup`,this.releaseLetGoTitle,!0),document.addEventListener(`pointercancel`,this.releaseLetGoTitle,!0),this.hasUpdated&&this.body&&this.observeText()}disconnectedCallback(){super.disconnectedCallback(),this.resizeObserver.disconnect(),document.fonts?.removeEventListener(`loadingdone`,this.measureLater),this.stopListening?.(),this.stopWatchingHold?.(),document.removeEventListener(`pointerup`,this.releaseLetGoTitle,!0),document.removeEventListener(`pointercancel`,this.releaseLetGoTitle,!0),this.titleLetGo=void 0,this.stopHoldingPopup?.(),s2(this.barTouch?.id,o2),this.barTouch&&=(delete this.barTouch.button.dataset.touch,void 0)}observeText(){this.body&&this.resizeObserver.observe(this.body)}updated(e){super.updated(e),(e.has(`box`)||e.has(`maximized`))&&requestAnimationFrame(()=>this.scrollText(this.textTop))}constructor(){super(),this.canGoBack=!1,this.active=!1,this.maximized=!1,this.blocked=!1,this.wideWrap=!1,this.printed=[],this.box={x:0,y:0,width:0,height:0},this.room={x:0,y:0,width:0,height:0},this.textTop=0,this.textHeight=0,this.keptScrollBar=!1,this.frameCursor=``,this.tabFromStart=!1,this.resizeObserver=new ResizeObserver(()=>requestAnimationFrame(()=>{this.measureText(),this.scrollText(this.textTop)})),this.measureLater=()=>this.measureText(),this.wheelLeft=0,this.onWheel=e=>{if(this.popup)return;let t=this.text?.clientHeight??0,{line:n,max:r}=SA(this.textHeight,t,TA);this.wheelLeft=Ek(e,{top:this.textTop,visible:t,count:r+t,left:this.wheelLeft,step:n},e=>this.scrollText(e))},this.releaseLetGoTitle=e=>{if(e.pointerId!==this.titleLetGo)return;this.titleLetGo=void 0;let t=e.composedPath(),n=[...this.shadowRoot?.querySelectorAll(`.bar button`)??[]].find(e=>t.includes(e));e.type===`pointerup`&&n?.click()},this.closePopupMenu=()=>{this.popupMenuPosition=void 0,this.shadowRoot?.activeElement||this.takeFocus()},this.addEventListener(`keydown`,e=>this.endSizingByKey(e)||this.endTitleDragByKey(e),{capture:!0}),this.addEventListener(`focusout`,()=>{this.sizing&&this.takeFocus()});for(let e of EA)this.addEventListener(e,e=>this.dropBlockedPress(e),{capture:!0})}dropBlockedPress(e){this.blocked&&(e.preventDefault(),e.stopPropagation())}firstUpdated(e){super.firstUpdated(e),this.observeText();let t=this.getWindow();t&&(t.position={x:this.box.x,y:this.box.y})}getPlace(){let{x:e,y:t}=this.box;return{...this.getWindow()?.position??{x:e,y:t}}}setPlace(e){let t=this.getWindow();t&&(t.position={...e},t.moveWindow())}getWindow(){return this.shadowRoot?.querySelector(`paint-window`)}willUpdate(e){let t=e.get(`box`),{x:n,y:r}=this.box,i=this.getWindow();i&&e.has(`box`)&&(t?.x!==n||t?.y!==r)&&(i.position={x:n,y:r}),e.has(`topic`)&&(this.textTop=0,this.popup=void 0),this.keepScrollBar(e),this.blocked&&this.sizing&&this.letGoOfFrame(),e.get(`popup`)&&!this.popup&&(this.tabFromStart=!0,this.popupMenuPosition=void 0)}keepScrollBar(e){e.has(`topic`)||e.has(`maximized`)?this.keptScrollBar=!1:e.has(`box`)&&(this.keptScrollBar||=this.textHeight>this.getTextView())}getTextView(){let{height:e,width:t}=this.box;return Math.max(0,e-hO(mO(t))-dO.textBottom)}async takeFocus(){await this.updateComplete,await this.getWindow()?.updateComplete,this.text?.focus({preventScroll:!0})}measureText(){let e=Math.ceil(this.body?.scrollHeight??0);e!==this.textHeight&&(this.textHeight=e,this.request({kind:`text-height`,height:e}))}request(e){this.dispatchEvent(new CustomEvent(`help-topic`,{detail:e}))}scrollText(e){let t=this.text?.clientHeight??0,{max:n}=SA(this.textHeight,t,TA);this.textTop=Math.max(0,Math.min(e,n))}onKeyDown(e){if(this.menuPosition)return;if(this.popup){dA(e.key,mn(e),e.ctrlKey)===`copy`?(e.preventDefault(),this.request({kind:`copy`,text:EE(this.popup.term)})):[`Shift`,`Control`,`Alt`,`Meta`].includes(e.key)||(e.preventDefault(),this.popup=void 0);return}let t=e.composedPath()[0],n=dA(e.key,mn(e),e.ctrlKey),r=this.text?.clientHeight??0,{line:i,page:a,max:o}=SA(this.textHeight,r,TA);n===`next`&&e.shiftKey?(e.preventDefault(),this.focusHotspot(-1)):n&&(e.preventDefault(),{close:()=>this.request({kind:`close`}),back:()=>this.canGoBack&&this.request({kind:`back`}),topics:()=>this.request({kind:`topics`}),options:()=>this.openOptions(),next:()=>this.focusHotspot(1),previous:()=>this.focusHotspot(-1),activate:()=>t.click?.(),"line-down":()=>this.scrollText(this.textTop+i),"line-up":()=>this.scrollText(this.textTop-i),"page-down":()=>this.scrollText(this.textTop+a),"page-up":()=>this.scrollText(this.textTop-a),start:()=>this.scrollText(0),end:()=>this.scrollText(o),copy:()=>this.request({kind:`copy`})}[n]())}focusHotspot(e){let t=this.shadowRoot,n=[...t?.querySelectorAll(`.term, .related`)??[]],r=this.tabFromStart?void 0:t?.activeElement;this.tabFromStart=!1,Tt(n,r,e)?.focus()}showPopup(e,t){let n=this.getMeasure(),r=function(e){return Math.max(yA,e-vA)}(this.box.width),i=e.popup.map(e=>function(e,t,n){return m2(h2(e).split(` `),t,n)}(e,n,r)),a=g2(i.flat().map(n),wA);a.height+=5*Math.max(0,i.length-1);let o=S(this),s=(o&&ra(o))??sa,c=t.getBoundingClientRect();this.popup={term:e,lines:i,box:function(e,t,n){let r={width:t.width+6,height:t.height+6},i=e.x+e.width/2,a=e.y+e.height,o=n.y+n.height,s=a+r.height>o?a-xA-r.height:a;return{...wO({x:Math.round(i-r.width/2),y:s,...r},{...n,x:n.x+bA,width:n.width-4,height:n.height-bA}),...t}}(ta({x:c.left,y:c.top,width:c.width,height:c.height},s),a,this.room)}}getMeasure(){CA.canvas??=document.createElement(`canvas`).getContext(`2d`);let e=CA.canvas,{fontStyle:t,fontWeight:n,fontSize:r,fontFamily:i}=getComputedStyle(this);return e?(e.font=`${t} ${n} ${r} ${i}`,t=>e.measureText(t).width):e=>e.length*Number.parseFloat(r)*.5}onPress(e){this.titleLetGo=void 0,this.popup&&!this.isPopupMenuPress(e)&&(e.composedPath().includes(this)?this.holdPopup(e):this.popup=void 0)}holdPopup(e){e.preventDefault(),e.stopPropagation(),this.stopHoldingPopup?.();let{pointerId:t}=e,n=e.button===2,r=!1,i,a=e=>{let t=function(e,t){return e.type===`pointerdown`||e.type===`keydown`?t?`end`:`pass`:e.isTrusted&&(e.type===`contextmenu`||e.detail>0)?`drop`:`pass`}(e,r);t===`drop`?(e.preventDefault(),e.stopImmediatePropagation()):t===`end`&&o()},o=()=>{clearTimeout(i),document.removeEventListener(`pointerup`,s,!0),document.removeEventListener(`pointercancel`,s,!0);for(let e of hA)document.removeEventListener(e,a,!0);this.removeAttribute(`holding-popup`),this.stopHoldingPopup=void 0},s=e=>{e.pointerId===t&&(document.removeEventListener(`pointerup`,s,!0),document.removeEventListener(`pointercancel`,s,!0),this.removeAttribute(`holding-popup`),n&&e.type===`pointerup`&&this.popup?this.popupMenuPosition={x:e.clientX,y:e.clientY}:this.popup=void 0,r=!0,i=setTimeout(o,500))};document.addEventListener(`pointerup`,s,!0),document.addEventListener(`pointercancel`,s,!0);for(let e of hA)document.addEventListener(e,a,!0);this.setAttribute(`holding-popup`,``),this.stopHoldingPopup=o}pressBarByFinger(e){let t=e.target.closest(`button`);e.pointerType!==`touch`||e.button!==0||this.barTouch||!t||t.disabled||(e.preventDefault(),this.barTouch={id:e.pointerId,button:t},e.isTrusted&&t.setPointerCapture(e.pointerId),this.shadowRoot?.activeElement||this.takeFocus(),this.followBarFinger(e))}followBarFinger(e){let t=this.barTouch?.button;if(t&&e.pointerId===this.barTouch?.id){let n=nA(e,t.getBoundingClientRect());t.dataset.touch=n?`in`:`out`}}releaseBarFinger(e){let t=this.barTouch;if(t?.id!==e.pointerId||!t)return;this.followBarFinger(e);let n=t.button.dataset.touch===`in`;this.barTouch=void 0,delete t.button.dataset.touch,e.type!==`pointercancel`&&(rA(e.type,n,!1)&&t.button.click(),o2())}onWindowMouseDown(e){let t=e.currentTarget;ak(e.composedPath(),t)||(e.preventDefault(),this.shadowRoot?.activeElement||this.takeFocus())}endTitleDragByKey(e){let t=this.getWindow(),n=t?.getTitlePointer(),r=mA(e,t);return r&&t?.getTitlePointer()===void 0&&(this.titleLetGo=n),r}pressFrame(e){let t=this.getWindow();if(this.maximized&&this.isOnOwnTitle(e)){e.stopPropagation();return}if(e.button!==0||this.maximized||this.sizing||!t||this.isOnScrollBar(e))return;let n=vO(this.getPointInWindow(e,t),this.box);if(!n)return;e.preventDefault(),this.shadowRoot?.activeElement||this.text?.focus({preventScroll:!0}),e.isTrusted&&t.setPointerCapture(e.pointerId);let{width:r,height:i}=this.box;this.sizing={pointerId:e.pointerId,pointer:{x:e.clientX,y:e.clientY},handle:n,start:{x:e.clientX,y:e.clientY},box:{...this.getPlace(),width:r,height:i},by:{x:0,y:0}},this.toggleAttribute(`holding-frame`,!0)}isOnScrollBar(e){return e.composedPath().some(e=>e instanceof Element&&e.localName===`paint-scroll-bar`)}isOnOwnTitle(e){let t=this.getWindow()?.shadowRoot?.querySelector(`.title-bar`),n=e.composedPath();return!!t&&n.includes(t)&&!n.some(e=>e instanceof Element&&e.localName===`paint-window-title-bar-button`)}getPointInWindow({clientX:e,clientY:t},n){let{left:r,top:i}=n.getBoundingClientRect();return{x:e-r,y:t-i}}followFrame(e){let{sizing:t}=this;t?e.pointerId===t.pointerId&&(t.pointer={x:e.clientX,y:e.clientY},this.showHeldPointer(`plain`),this.sizeBy({x:e.clientX-t.start.x,y:e.clientY-t.start.y})):this.showFramePointer(e)}showFramePointer(e){let t=this.getWindow(),n=t&&!this.maximized&&!this.blocked?vO(this.getPointInWindow(e,t),this.box):void 0;this.frameCursor=n?gh(n):``}sizeBy(e){let{sizing:t}=this;t&&(t.by=e,t.pointerBy=void 0,this.resizeTo(yO(t.box,t.handle,us(t.box,t.handle,e,this.room))))}resizeTo({x:e,y:t,width:n,height:r}){this.setPlace({x:e,y:t}),this.request({kind:`size`,width:n,height:r})}endSizing(e){e.pointerId===this.sizing?.pointerId&&(this.sizing=void 0,this.showHeldPointer(void 0),this.removeAttribute(`holding-frame`),this.showFramePointer(e))}letGoOfFrame(){let{sizing:e}=this;this.sizing=void 0,this.showHeldPointer(void 0),this.removeAttribute(`holding-frame`);let t=this.getWindow();e&&t?.hasPointerCapture(e.pointerId)&&t.releasePointerCapture(e.pointerId)}endSizingByKey(e){let{sizing:t}=this;if(!t)return!1;let n=pA(e);return n===`move`?this.stepFrame(fA(e.key)):n!==`drop`&&(this.letGoOfFrame(),n===`back`&&this.resizeTo(t.box)),!0}stepFrame(e){let{sizing:t}=this;if(!t)return;let{hold:n,box:r}=function(e,t,n){let r=xO(e.box,CO(e,n),e.handle),i=e.pointerBy??e.by;if(function(e,t,n,r){let i=SO(e),a=-i*(n.y+t.y);return i!==0&&t.y!==0&&a>=0&&!(i*t.y<0&&a<=-i*r.y)}(e.handle,t,r,i))return{hold:{...e,pointerBy:i},box:CO(e,n)};let{handle:a,by:o,kept:s}=function(e,t){let{horizontal:n,vertical:r}=e,i=n!==`middle`&&r!==`middle`,a={x:t.x!==0&&n===`middle`,y:t.y!==0&&r===`middle`};return{handle:{horizontal:a.x?bO(t.x,`left`,`right`):n,vertical:a.y?bO(t.y,`top`,`bottom`):r},by:{x:a.x?0:t.x,y:a.y?0:t.y},kept:{x:n!==`middle`,y:i}}}(e.handle,t),c={x:a.horizontal!==e.handle.horizontal,y:a.vertical!==e.handle.vertical},l={x:e.start.x+(c.x?e.by.x:0),y:e.start.y+(c.y?e.by.y:0)},u={x:i.x-(c.x?e.by.x:0),y:i.y-(c.y?e.by.y:0)},d=yO(e.box,a,us(e.box,a,{x:r.x+o.x,y:r.y+o.y},n)),f=xO(e.box,d,a);return{hold:{handle:a,box:e.box,by:{x:a.horizontal===`middle`?e.by.x:f.x,y:a.vertical===`middle`?e.by.y:f.y},start:{x:l.x-(s.x?f.x-u.x:0),y:l.y-(s.y?f.y-u.y:0)},pointerBy:{x:s.x?f.x:u.x,y:s.y?f.y:u.y}},box:d}}(t,e,this.room);if(this.sizing={...t,...n},n.handle.horizontal!==t.handle.horizontal||n.handle.vertical!==t.handle.vertical)this.showHeldPointer(`frame`),this.frameCursor=gh(n.handle);else{let e=n.handle.horizontal===`middle`;this.showHeldPointer(e&&this.isOverTextAfter(t.pointer,r)?`text`:`plain`)}this.resizeTo(r)}isOverTextAfter({x:e,y:t},n){let r=this.text?.getBoundingClientRect();if(!r)return!1;let i=this.getPlace(),a=r.top+n.y-i.y,o=r.bottom+n.y+n.height-i.y-this.box.height;return e>=r.left&&e<r.right&&t>=a&&t<o}showHeldPointer(e){this.toggleAttribute(`plain-pointer`,e===`plain`),this.toggleAttribute(`text-pointer`,e===`text`),this.toggleAttribute(`frame-pointer`,e===`frame`)}renderHoldRoom(){let{x:e,y:t,width:n,height:r}=this.room;return h`<div
      class="hold-room"
      style="${E({transform:`translate(${e}px, ${t}px)`,width:`${n}px`,height:`${r}px`,cursor:this.frameCursor||`default`})}"
    ></div>`}openOptions(){let e=this.optionsButton?.getBoundingClientRect();e&&(this.menuPosition={x:e.left+5,y:e.top+5})}getOptionsEntries(){return[{caption:`Annotate...`,mnemonic:`A`,helpText:``},{caption:`Copy`,mnemonic:`o`,helpText:``,instance:{execute:()=>this.request({kind:`copy`})}},{caption:`Print Topic...`,mnemonic:`P`,helpText:``,instance:{execute:()=>this.request({kind:`print`})}},{caption:`Font`,mnemonic:`F`,helpText:``},{caption:`Keep Help on Top`,mnemonic:`K`,helpText:``},{caption:`Use System Colors`,mnemonic:`U`,helpText:``}]}isPopupMenuPress(e){let t=this.shadowRoot?.querySelector(`.popup-menu`);return!!this.popupMenuPosition&&!!t&&e.composedPath().includes(t)}getPopupMenuEntries(){let e=this.popup?.term;return this.getOptionsEntries().filter(e=>`caption`in e&&(e.caption===`Copy`||e.caption===`Print Topic...`)).map(t=>t.caption===`Copy`&&e?{...t,instance:{execute:()=>this.request({kind:`copy`,text:EE(e)})}}:t)}onPopupContextMenu(e){e.preventDefault(),e.stopPropagation(),this.popupMenuPosition={x:e.clientX,y:e.clientY}}onContextMenu(e){e.preventDefault(),this.popup=void 0,this.menuPosition={x:e.clientX,y:e.clientY}}renderText(e){return typeof e==`string`?h`${e}`:h`${e.map(e=>typeof e==`string`?e:h`<span
            class="term"
            tabindex="-1"
            role="button"
            @click="${t=>this.showPopup(e,t.currentTarget)}"
            >${e.term}</span
          >`)}`}renderBlock(e){switch(e.kind){case`paragraph`:return h`<p>${this.renderText(e.text)}</p>`;case`steps`:return h`<ol class="${e.steps.length>1?`steps`:`single`}">
          ${e.steps.map(e=>h`<li>
                ${this.renderText(e.text)}
                ${(e.more??[]).map(e=>h`<p class="more">${this.renderText(e)}</p>`)}
                ${e.bullets?.length?h`<ul class="inner">
                        ${e.bullets.map(e=>h`<li>${this.renderText(e)}</li>`)}
                      </ul>`:g}
              </li>`)}
        </ol>`;case`bullets`:return h`<ul>
          ${e.items.map(e=>h`<li>${this.renderText(e)}</li>`)}
        </ul>`;case`note`:return h`<p class="heading">${e.heading}</p>
          <ul>
            ${e.items.map(e=>h`<li>${this.renderText(e)}</li>`)}
          </ul>`;case`keys`:return h`<table class="keys">
          ${e.rows.map(e=>h`<tr>
                <td>${e.keys}</td>
                <td>${this.renderText(e.action)}</td>
              </tr>`)}
        </table>`}}renderTopic(e){return h`<p class="title">${e.heading??e.title}</p>
      ${e.body.map(e=>this.renderBlock(e))}
      ${e.related?.length?h`<div class="rule">
              <button
                class="related"
                tabindex="-1"
                aria-label="Related Topics"
                @click="${()=>this.request({kind:`related`})}"
              ></button
              ><span>Related Topics</span>
            </div>`:g}`}render(){let{topic:e,box:t}=this,n=mO(t.width),r=this.getTextView(),i=SA(this.textHeight,r,TA),a=this.keptScrollBar||this.textHeight>r,o=this.getPlace();return h`${this.renderHoldRoom()}<paint-window
        modeless
        sizable
        minimize
        maximize
        close
        ?maximized="${this.maximized}"
        caption="Paint Help"
        ?inactive="${!this.active||!!this.popup}"
        style="${E({transform:`translate(${o.x}px, ${o.y}px)`,width:`${t.width}px`,height:`${t.height}px`,cursor:this.frameCursor})}"
        @pointerdown="${{handleEvent:e=>this.pressFrame(e),capture:!0}}"
        @pointermove="${this.followFrame}"
        @pointerup="${this.endSizing}"
        @pointercancel="${this.endSizing}"
        @lostpointercapture="${this.endSizing}"
        @close="${()=>this.request({kind:`close`})}"
        @minimize="${()=>this.request({kind:`minimize`})}"
        @maximize="${()=>this.request({kind:`maximize`})}"
        @keydown="${this.onKeyDown}"
        @mousedown="${this.onWindowMouseDown}"
      >
        <span slot="icon">${a8}</span>
        <div
          class="client"
          style="${E({width:`${t.width-8}px`,height:`${t.height-27}px`})}"
        >
          <div
            class="bar"
            style="${E({height:`${21*n-1}px`})}"
            @pointerdown="${this.pressBarByFinger}"
            @pointermove="${this.followBarFinger}"
            @pointerup="${this.releaseBarFinger}"
            @pointercancel="${this.releaseBarFinger}"
            @lostpointercapture="${this.releaseBarFinger}"
          >
            <button
              tabindex="-1"
              @click="${()=>this.request({kind:`topics`})}"
            >
              ${P(`Help Topics`,`T`)}
            </button>
            <button
              tabindex="-1"
              ?disabled="${!this.canGoBack}"
              @click="${()=>this.request({kind:`back`})}"
            >
              ${P(`Back`,`B`)}
            </button>
            <button
              class="options"
              tabindex="-1"
              @click="${()=>this.openOptions()}"
            >
              ${P(`Options`,`O`)}
            </button>
          </div>
          <div class="area">
            <div
              class="text"
              tabindex="0"
              role="document"
              aria-label="${e?.title??`Paint Help`}"
              @contextmenu="${this.onContextMenu}"
              @wheel="${this.onWheel}"
            >
              <div
                class="body"
                style="${E({transform:`translateY(${-this.textTop}px)`,"margin-right":`${this.wideWrap&&a?-10:0}px`})}"
              >
                ${e?this.renderTopic(e):g}
              </div>
            </div>
            ${a?h`<paint-scroll-bar
                    orientation="vertical"
                    .position="${this.textTop}"
                    .visible="${r}"
                    .content="${i.max+r}"
                    .arrowStep="${i.line}"
                    .pageStep="${i.page}"
                    @scroll-position="${e=>this.scrollText(e.detail)}"
                  ></paint-scroll-bar>`:g}
          </div>
        </div>
      </paint-window>
      ${this.renderPopup()} ${this.renderPrinted()}
      <paint-context-menu
        label="Options"
        .entries="${this.getOptionsEntries()}"
        .position="${this.menuPosition}"
        @close-context-menu="${()=>this.menuPosition=void 0}"
      ></paint-context-menu>
      <paint-context-menu
        class="popup-menu"
        label="Pop-up"
        .entries="${this.getPopupMenuEntries()}"
        .position="${this.popupMenuPosition}"
        @close-context-menu="${this.closePopupMenu}"
      ></paint-context-menu>`}renderPopup(){let{popup:e}=this;if(!e)return h``;let{x:t,y:n,width:r,height:i}=e.box,a=(e,t)=>({transform:`translate(${e}px, ${t}px)`,width:`${r}px`,height:`${i}px`});return h`<div
        class="popup-shadow"
        style="${E(a(t+6,n+6))}"
      ></div>
      <div
        class="popup"
        role="tooltip"
        style="${E(a(t,n))}"
        @mousedown="${e=>e.preventDefault()}"
        @contextmenu="${this.onPopupContextMenu}"
      >
        ${e.lines.map(e=>this.renderPopupParagraph(e))}
      </div>`}renderPopupParagraph(e){return h`<p>${e.join(`
`)}</p>`}renderPrinted(){return this.printed.length===0?h``:h`<div class="printed">
      ${this.printed.map(e=>h`<div class="body">${this.renderTopic(e)}</div>`)}
    </div>`}};N([y({attribute:!1})],J.prototype,`topic`,void 0),N([y({type:Boolean})],J.prototype,`canGoBack`,void 0),N([y({type:Boolean})],J.prototype,`active`,void 0),N([y({type:Boolean})],J.prototype,`maximized`,void 0),N([y({type:Boolean})],J.prototype,`blocked`,void 0),N([y({type:Boolean})],J.prototype,`wideWrap`,void 0),N([y({attribute:!1})],J.prototype,`printed`,void 0),N([y({attribute:!1})],J.prototype,`box`,void 0),N([y({attribute:!1})],J.prototype,`room`,void 0),N([b()],J.prototype,`textTop`,void 0),N([b()],J.prototype,`textHeight`,void 0),N([b()],J.prototype,`keptScrollBar`,void 0),N([b()],J.prototype,`popup`,void 0),N([b()],J.prototype,`menuPosition`,void 0),N([b()],J.prototype,`frameCursor`,void 0),N([b()],J.prototype,`popupMenuPosition`,void 0),N([x(`.text`)],J.prototype,`text`,void 0),N([x(`.body`)],J.prototype,`body`,void 0),N([x(`.options`)],J.prototype,`optionsButton`,void 0),J=CA=N([v(`paint-dialog-help-topic`)],J);function ej(e){return e.match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu)??[]}function tj(e,t){let n=t.toLocaleLowerCase();return[...e.keys()].filter(e=>e.toLocaleLowerCase().startsWith(n)).sort(bE)}function nj(e){return e.split(/\s+/).filter(e=>e!==``)}function rj(e,t){let n=nj(t);return{words:tj(e,n.at(-1)??``),continued:n.length>1}}function ij(e,t,{row:n,focused:r,press:i}){let a=e[n],o=new Set(i===`only`?[]:t);if(i===`range`){let t=Math.max(r,0),i=o.has(e[t]),a=e.slice(Math.min(t,n),Math.max(t,n)+1);for(let e of a)i?o.add(e):o.delete(e)}else i===`toggle`&&o.has(a)?o.delete(a):o.add(a);return e.filter(e=>o.has(e))}var aj={contents:{caption:`Contents`,left:11,width:54},index:{caption:`Index`,left:65,width:42},find:{caption:`Find`,left:107,width:42}},oj=`Click a book, and then click Open. Or click another tab, such as Index.`,sj=`Click a topic, and then click Display. Or click another tab, such as Index.`,cj=class extends _{static get styles(){return[tv,tA,o`
        paint-window {
          position: absolute;
          top: 0;
          left: 0;
          box-sizing: border-box;
          /* Below the menus, which open over it, as the thumbnail. */
          z-index: calc(var(--z-index-menu) - 1);
        }

        .content {
          position: relative;
          line-height: 13px;
        }

        .content > * {
          position: absolute;
        }

        .tabs {
          left: 0;
          top: 0;
        }

        /*
         * The tabs and the push buttons keep their size whatever the font:
         * a wider text is cut at their edges, not wrapped.
         */
        .tab {
          position: absolute;
          top: 9px;
          height: 18px;
          white-space: nowrap;
          overflow: hidden;
        }

        .tab svg {
          position: absolute;
          top: 0;
          left: 0;
        }

        .tab span {
          position: absolute;
          left: 3px;
          right: 3px;
          top: 3px;
          height: 14px;
          box-sizing: border-box;
          text-align: center;
          border: 1px solid transparent;
          z-index: 0;
        }

        .tab.chosen {
          top: 7px;
          height: 22px;
          background-color: var(--button-face);
        }

        /*
         * Measured in Windows 95 Paint: the dotted rectangle of the focused
         * tab strip lies 3 pixels inside the chosen tab, down to 3 rows
         * above the page's top line.
         */
        .tab.chosen span {
          top: 3px;
          height: 16px;
        }

        .tabs:focus {
          outline: none;
        }

        /*
         * Every other pixel of the rectangle is black, those whose row and
         * column add up to an odd number on the page's grid of the tabs.
         */
        .tabs:focus .tab.chosen span::before,
        .tabs:focus .tab.chosen span::after {
          content: '';
          position: absolute;
          inset: -1px;
          z-index: -1;
          background: conic-gradient(
            var(--button-text) 0 25%,
            transparent 0 50%,
            var(--button-text) 0 75%,
            transparent 0
          );
          background-size: 2px 2px;
        }

        .tabs:focus .tab.chosen span::after {
          inset: 0;
          background: var(--button-face);
        }

        .light {
          fill: var(--button-light);
        }

        .face-light {
          fill: var(--button-face-light);
        }

        .dark {
          fill: var(--button-dark);
        }

        .darker {
          fill: var(--button-darker);
        }

        /*
         * Measured in Windows 95 Paint: the page has a white line above and
         * left, the light edge colour inside it, grey and black below and
         * right; its top line is open below the chosen tab.
         */
        .page,
        .page-edge {
          left: 6px;
          top: 27px;
          box-sizing: border-box;
          box-shadow:
            inset -1px -1px var(--button-darker),
            inset 1px 1px var(--button-light),
            inset -2px -2px var(--button-dark),
            inset 2px 2px var(--button-face-light);
        }

        /* The page's left lines over the chosen first tab's last rows. */
        .page-edge {
          width: 2px;
          height: 2px;
          box-shadow:
            inset 1px 0 var(--button-light),
            inset 2px 0 var(--button-face-light);
        }

        .line {
          left: 25px;
          top: 51px;
          white-space: nowrap;
        }

        .label {
          white-space: nowrap;
        }

        .label .number {
          display: inline-block;
          width: 12px;
        }

        paint-button {
          width: 75px;
          height: 23px;
          white-space: nowrap;
          overflow: hidden;
        }

        paint-button[aria-disabled] {
          color: var(--disabled-text);
          text-shadow: 1px 1px var(--disabled-text-backdrop);
          pointer-events: none;
        }

        span.mnemonic {
          text-decoration: underline;
        }

        /*
         * The tree view. Measured in Windows 95 Paint: from (27, 98) of the
         * frame, 378 by 275 pixels, a sunken frame of 2 pixels, white
         * inside; rows of 18 pixels, 23 pixels further in for each level;
         * the book's picture 4 pixels from the row's start at level 1, the
         * caption 22 pixels after the picture.
         */
        .tree {
          left: 24px;
          top: 76px;
          width: 378px;
          height: 275px;
        }

        .tree .row {
          position: relative;
          height: 18px;
          line-height: 18px;
          white-space: nowrap;
        }

        /*
         * The pictures begin in the row's first row, over the row's top
         * border of the list rows.
         */
        .tree .row-book,
        .tree .row-topic {
          top: -1px;
        }

        .tree .row svg {
          position: absolute;
          top: 0;
        }

        .tree .row .row-topic svg {
          margin-left: -1px;
        }

        /*
         * The caption's baseline lies in the row's 13th row (in the
         * application's font), inside the rows of the selection.
         */
        .tree .caption {
          position: absolute;
          top: -1px;
          height: 18px;
          line-height: 14px;
          padding: 1px;
          border: 1px solid transparent;
          box-sizing: border-box;
        }

        /*
         * Measured in Windows 95 Paint: the selected row's caption is white
         * on navy in the row's rows 2 to 17, with a dotted rectangle around
         * them in the row's first and last row, light yellow dots on black,
         * every second pixel, while the tree view has the focus; without
         * the focus the row looks like the others. The dots keep to the
         * columns and rows of the window, as in the combo boxes: a caption
         * one level deeper, 23 pixels further in, begins with a yellow dot
         * where one at level 1 begins with a black one. The rows are 18
         * pixels high, so scrolling by a row keeps the dots, and the window
         * carries them along when it moves.
         */
        .tree:focus .caption.selected {
          background:
            linear-gradient(var(--highlight), var(--highlight)) padding-box,
            conic-gradient(
                rgb(255 255 127) 0 25%,
                black 0 50%,
                rgb(255 255 127) 0 75%,
                black 0
              )
              0 0 / 2px 2px border-box;
          color: var(--highlight-text);
        }

        .tree:focus .caption.selected.odd {
          background-position:
            0 0,
            1px 0;
        }

        .field {
          left: 36px;
          top: 70px;
          width: 359px;
        }

        .index-list {
          left: 36px;
          top: 118px;
          width: 359px;
          height: 225px;
        }

        .index-list .row.second {
          padding-left: 15px;
        }

        .find-combo {
          left: 24px;
          top: 61px;
          width: 293px;
          height: 21px;
          display: flex;
        }

        .find-combo input {
          flex: 1;
          min-width: 0;
        }

        .find-combo .drop {
          position: absolute;
          right: 2px;
          top: 2px;
          width: 16px;
          height: 17px;
          box-sizing: border-box;
          padding: 6px 0 0 4px;
          background-color: var(--button-face);
          box-shadow:
            inset -1px -1px var(--button-darker),
            inset 1px 1px var(--button-face-light),
            inset -2px -2px var(--button-dark),
            inset 2px 2px var(--button-light);
          display: flex;
          align-items: flex-start;
        }

        .find-words {
          left: 24px;
          top: 107px;
          width: 293px;
          height: 95px;
        }

        /*
         * Measured in Windows 95 Paint: the inner ring of the Find tab's
         * lists is the face colour below and right, not the light edge
         * colour of the other frames.
         */
        .find-words,
        .find-topics {
          background:
            ${E0},
            linear-gradient(var(--button-face), var(--button-face)) right 1px
              top 0 / 1px 100%,
            linear-gradient(var(--button-face), var(--button-face)) left 0
              bottom 1px / 100% 1px,
            linear-gradient(var(--button-darker), var(--button-darker)) left 0
              top 1px / 100% 1px,
            linear-gradient(var(--button-darker), var(--button-darker)) left 1px
              top 0 / 1px 100%,
            white;
          background-repeat: no-repeat;
          background-origin: border-box;
        }

        .find-topics {
          left: 24px;
          top: 229px;
          width: 390px;
          height: 95px;
        }

        /*
         * Measured in Windows 95 Paint: the focus rectangle of the Find
         * tab's lists is solid black, on white rows and on navy ones; the
         * Index tab's stays dotted.
         */
        .find-words:focus .row.focused,
        .find-topics:focus .row.focused {
          border-color: black;
          background-image: none;
        }

        .find-button {
          left: 324px;
          width: 83px;
          height: 23px;
        }

        /*
         * Measured in Windows 95 Paint: 192 by 20 pixels, grey above and
         * left, white below and right (with the corners they share), black
         * inside that on all four sides.
         */
        .status {
          top: 336px;
          width: 192px;
          height: 20px;
          box-sizing: border-box;
          padding: 4px 4px 0;
          white-space: nowrap;
          overflow: hidden;
          box-shadow:
            inset -1px -1px var(--button-light),
            inset 1px 1px var(--button-dark),
            inset 0 0 0 2px var(--button-darker);
        }
      `]}connectedCallback(){super.connectedCallback();let e=()=>this.getWindow();this.stopWatchingHold=_A(()=>e()?.getTitlePointer(),()=>e()?.endTitleDrag(!1))}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this.findTimer),this.stopWatchingHold?.()}willUpdate(e){e.has(`content`)&&(this.words=void 0,this.indexRows=void 0,this.found=this.findNow())}constructor(){super(),this.content=pE,this.place={x:0,y:0},this.active=!1,this.found=[],this.wheelLeft=new Map,this.addEventListener(`keydown`,e=>mA(e,this.getWindow()),{capture:!0})}firstUpdated(e){super.firstUpdated(e);let t=this.getWindow();t&&(t.position={...this.place})}getPlace(){return{...this.getWindow()?.position??this.place}}getLeftPlace(){return this.getWindow()?.getRestingPlace()??{...this.place}}getWindow(){return this.shadowRoot?.querySelector(`paint-window`)}updated(e){super.updated(e),this.markDefaultButton()}markDefaultButton(){let e=this.shadowRoot;e&&(sn(e),e.querySelectorAll(`paint-button[aria-disabled][default]`).forEach(e=>e.removeAttribute(`default`)))}async focusTab(e=!1){await this.updateComplete,await this.getWindow()?.updateComplete;let t=this.shadowRoot?.querySelector(`.tree, input`);t?.focus({preventScroll:!0}),e&&t instanceof HTMLInputElement&&t.select()}request(e){this.dispatchEvent(new CustomEvent(`help-topics`,{detail:e}))}getIndexRows(){return this.indexRows??=function(e){let t=new Map;for(let n of e.topics)for(let{entry:e,subentry:r}of n.keywords){let i=e.toLocaleLowerCase(),a=t.get(i)??{entry:e,topics:[],subentries:new Map};if(t.set(i,a),r){let e=r.toLocaleLowerCase(),t=a.subentries.get(e)??{subentry:r,topics:[]};a.subentries.set(e,t),yD(t.topics,n.id)}else yD(a.topics,n.id)}return[...t.values()].sort((e,t)=>bE(e.entry,t.entry)).flatMap(({entry:e,topics:t,subentries:n})=>[{entry:e,topics:t},...[...n.values()].sort((e,t)=>bE(e.subentry,t.subentry)).map(t=>({entry:e,...t}))])}(this.content),this.indexRows}getWords(){return this.words??=function(e){let t=new Map;for(let n of e.topics){let e=[n.title,...gE(n),..._E(n)];for(let r of e.flatMap(ej)){let e=t.get(r)??new Set;e.add(n.id),t.set(r,e)}}return t}(this.content),this.words}getContentsRows(){return rD(this.content,this.session.contents.expanded)}getSelectedContentsRow(){let{selected:e}=this.session.contents;return this.getContentsRows().find(t=>t.id===e)}hasSelection(){switch(this.session.tab){case`contents`:return!!this.getSelectedContentsRow();case`index`:return this.session.index.selected>=0;case`find`:return this.found.length>0}}chooseTab(e,t=!0){e!==this.session.tab&&(this.session.tab=e,e===`find`&&(this.session.findShown=!0),e===`index`&&(this.session.index=function(e){return{text:e.text,selected:-1,top:0}}(this.session.index)),e===`contents`&&(this.session.contents=cD(this.content,this.session.contents)),sO(e),this.requestUpdate(),t&&this.focusTab(e===`index`))}pressTab(e,t){e.button===0&&(t===this.session.tab?this.shadowRoot?.querySelector(`.tabs`)?.focus({preventScroll:!0}):(this.chooseTab(t,!1),this.focusTab(!0)))}onTabKey(e){let t={ArrowLeft:!0,ArrowRight:!1}[e.key];if(t===void 0)return;e.preventDefault();let n=TD(this.session.tab,t);n&&this.chooseTab(n,!1)}runContents(e){let t=function(e,t,n){let r=rD(e,t.expanded);if(r.length===0)return{state:t};if(typeof n==`object`&&!(`letter`in n)){let i=`click`in n?n.click:n.doubleClick,a=r.find(e=>e.id===i);if(!a)return{state:t};let o=lD(e,t,{selected:a.id,button:`row`});return`click`in n?{state:o}:dD(e,o,a)}let i=Math.max(0,r.findIndex(e=>e.id===t.selected)),a=function(e,t,n){let r={ArrowUp:t-1,ArrowDown:t+1,Home:0,End:n-1,PageUp:t-14,PageDown:t+14},i=typeof e==`string`?r[e]:void 0;return i===void 0?void 0:Math.min(Math.max(i,0),n-1)}(n,i,r.length);if(a!==void 0)return{state:lD(e,t,{selected:r[a].id,button:`row`})};if(typeof n==`object`){let a=function(e,t,n){let r=n.charAt(0);if([...n].every(e=>e===r))return eD(e,t,r);let i=n.toLocaleLowerCase();for(let n=0;n<e.length;n++){let r=(t+n)%e.length;if(e[r].toLocaleLowerCase().startsWith(i))return r}}(r.map(e=>e.caption),i,n.letter);return a===void 0?{state:t}:{state:lD(e,t,{selected:r[a].id,button:`row`})}}return function(e,t,n,r,i){let a=n[r],o=a.topic?void 0:a;switch(i){case`Enter`:return dD(e,t,a);case`ArrowRight`:return o?.open?fD(e,t,n[r+1],a.level):o&&pD(e,t,o,[o.id]);case`ArrowLeft`:return o?.open?mD(e,t,o):fD(e,t,hD(n,r));case`Backspace`:return fD(e,t,hD(n,r));default:return o&&_D(e,t,o,i)}}(e,t,r,i,n)??{state:t}}(this.content,this.session.contents,e);this.session.contents=t.state,this.requestUpdate(),t.display&&this.request({kind:`display`,topic:t.display})}onTreeKey(e){let t={NumpadAdd:`plus`,NumpadSubtract:`minus`,NumpadMultiply:`star`,NumpadEnter:`Enter`}[e.code]??[`ArrowUp`,`ArrowDown`,`Home`,`End`,`PageUp`,`PageDown`,`ArrowRight`,`ArrowLeft`,`Backspace`,`Enter`].find(t=>t===e.key);t||e.key.length!==1||!/\p{L}|\p{N}/u.test(e.key)||e.altKey||e.ctrlKey||e.metaKey||(this.treeSearch=fk(this.treeSearch,e.key,e.timeStamp,dk),t={letter:this.treeSearch.text}),t&&(e.preventDefault(),e.stopPropagation(),this.runContents(t))}renderContents(){let{contents:e}=this.session,t=this.getContentsRows(),n=t.slice(e.top,e.top+15),r=n.findIndex(t=>t.id===e.selected);return h`<div class="line">
        ${e.topicLine?sj:oj}
      </div>
      <div
        class="tree list-frame"
        role="tree"
        aria-label="Contents"
        tabindex="0"
        data-stop
        data-part="tree"
        aria-activedescendant="${F(r<0?void 0:`tree-${e.top+r}`)}"
        @keydown="${this.onTreeKey}"
        @wheel="${n=>this.onListWheel(n,`tree`,e.top,15,t.length,e=>{this.session.contents={...this.session.contents,top:e},this.requestUpdate()})}"
      >
        <div class="list-inside">
          ${n.map((t,n)=>this.renderContentsRow(t,e.top+n))}
        </div>
        ${this.renderScrollBar(e.top,15,t.length,t=>{this.session.contents={...e,top:t},this.requestUpdate()})}
      </div>`}pressContentsRow(e,t){let n=e.currentTarget.querySelector(`.caption`)?.getBoundingClientRect().right??1/0;e.clientX<n&&ok(e.button)&&this.runContents(t)}renderContentsRow(e,t){let n=4+23*(e.level-1),r=e.id===this.session.contents.selected,i=e.open?r8:n8;return e.topic&&(i=i8),h`<div
      class="row"
      id="tree-${t}"
      role="treeitem"
      aria-level="${e.level}"
      aria-selected="${r}"
      aria-expanded="${F(e.topic?void 0:String(e.open))}"
      @pointerdown="${t=>this.pressContentsRow(t,{click:e.id})}"
      @mousedown="${sk}"
      @dblclick="${t=>this.pressContentsRow(t,{doubleClick:e.id})}"
    >
      <span
        class="${e.topic?`row-topic`:`row-book`}"
        style="${E({position:`absolute`,left:`${n}px`})}"
        >${i}</span
      >
      <span
        class="caption ${r?`selected`:``} ${n%2?`odd`:``}"
        style="${E({left:`${n+19}px`})}"
        >${e.caption}</span
      >
    </div>`}setIndexText(e){this.session.index=function(e,t,n){if(e.length===0)return{text:t,selected:-1,top:0};let r=t.toLocaleLowerCase(),i=e.map(e=>bD(e).toLocaleLowerCase()),a=r?i.findIndex(e=>e.startsWith(r)):-1;return a<0&&(a=i.filter(e=>e<r).length-1),a<0?n.selected<0?{text:t,selected:-1,top:n.top}:{text:t,selected:0,top:0}:{text:t,selected:a,top:function(e,t){return Math.min(Math.max(e-1,0),Math.max(t-17,0))}(a,e.length)}}(this.getIndexRows(),e,this.session.index),this.requestUpdate()}onIndexKey(e){let t=e.composedPath()[0],n=xD(this.getIndexRows(),this.session.index,e.key,!!t.closest?.(`.index-list`),e.key.length===1&&e.key!==` `&&!e.ctrlKey&&!e.metaKey);n&&(e.preventDefault(),this.session.index=n,this.requestUpdate())}selectIndexRow(e){this.session.index=SD(this.getIndexRows(),this.session.index,e),this.requestUpdate()}displayIndex(){let e=this.getIndexRows(),{index:t}=this.session,n=CD(e,t);switch((n.kind===`topic`||n.kind===`choose`)&&t.selected>=0&&(this.session.index=SD(e,t,t.selected)),n.kind){case`topic`:this.request({kind:`display`,topic:n.topic});break;case`choose`:this.chooser=n.topics;break;case`not-found`:this.request({kind:`not-found`})}}renderIndex(){let e=this.getIndexRows(),{index:t}=this.session;return h`<div
        class="label"
        style="${E({left:`24px`,top:`50px`})}"
      >
        <span class="number">1</span>${P(`Type the first few letters of the word you're looking for.`,`T`)}
      </div>
      ${T0({name:`index-text`,value:t.text,className:`field`,label:`Index`,height:20,onInput:e=>this.setIndexText(e)})}
      <div class="label" style="${E({left:`24px`,top:`99px`})}">
        <span class="number">2</span>${P(`Click the index entry you want, and then click Display.`,`C`)}
      </div>
      ${this.renderList({className:`index-list`,label:`Index entries`,rows:e.map(e=>({text:e.subentry??e.entry,second:!!e.subentry})),top:t.top,visible:17,selected:e=>e===t.selected,focused:Math.max(t.selected,0),onPress:e=>this.selectIndexRow(e),onActivate:()=>this.displayIndex(),onScroll:e=>{this.session.index={...t,top:e},this.requestUpdate()}})}`}findNow(){let{findText:e,findWords:t}=this.session,n=this.getWords(),r=t??rj(n,e).words;return function(e,t,n,r){let i=nj(n),a=i.length===0?[r]:i.map((e,n)=>n===i.length-1?r:tj(t,e));return e.topics.filter(e=>a.every(n=>n.some(n=>t.get(n)?.has(e.id)))).map(e=>e.id)}(this.content,n,e,r)}findLater(){clearTimeout(this.findTimer),this.findTimer=setTimeout(()=>{this.found=this.findNow(),this.session.findTopic=0,this.session.findTop=0},450)}setFindText(e){this.session.findText=e,this.session.findWords=void 0,this.session.findWordsTop=0,this.session.findWordFocus=0,this.requestUpdate(),this.findLater()}pressWord(e,t){let n=rj(this.getWords(),this.session.findText).words;e<0||e>=n.length||(this.session.findWords=ij(n,this.session.findWords??n,{row:e,focused:this.session.findWordFocus,press:t}),this.session.findWordFocus=e,this.found=this.findNow(),this.session.findTopic=0,this.session.findTop=0)}renderFind(){let{findText:e,findWords:t,findTopic:n}=this.session,r=rj(this.getWords(),e),i=new Set(t??r.words),a=yE(this.content,this.found),o=(e,t,n,r)=>h`<paint-button
        class="find-button"
        style="${E({top:`${e}px`})}"
        tabindex="${F(r?`0`:void 0)}"
        aria-disabled="${F(r?void 0:`true`)}"
        data-stop
        @click="${()=>r?.()}"
        >${P(t,n)}</paint-button
      >`;return h`<div
        class="label"
        style="${E({left:`24px`,top:`44px`})}"
      >
        <span class="number">1</span>${P(`Type the word(s) you want to find`,`T`)}
      </div>
      <div class="find-combo">
        ${T0({name:`find-text`,value:e,label:`Words to find`,height:21,onInput:e=>this.setFindText(e)})}
        <span class="drop" aria-hidden="true">
          <svg width="7" height="4">
            <path
              class="darker"
              d="M0 0h7v1H0zM1 1h5v1H1zM2 2h3v1H2zM3 3h1v1H3z"
            />
          </svg>
        </span>
      </div>
      <div class="label" style="${E({left:`24px`,top:`90px`})}">
        <span class="number">2</span>${P(`Select some matching words to narrow your search`,`S`)}
      </div>
      ${this.renderList({className:`find-words`,label:`Matching words`,rows:r.words.map(e=>({text:r.continued?`... ${e}`:e})),top:this.session.findWordsTop,visible:7,page:7,keepBar:!0,onScroll:e=>{this.session.findWordsTop=e,this.requestUpdate()},multiple:!0,selected:e=>i.has(r.words[e]),focused:this.session.findWordFocus,onPress:(e,t)=>this.pressWord(e,t.shiftKey?`range`:t.ctrlKey||t.metaKey?`toggle`:`only`)})}
      <div class="label" style="${E({left:`24px`,top:`212px`})}">
        <span class="number">3</span>${P(`Click a topic, then click Display`,`C`)}
      </div>
      ${this.renderList({className:`find-topics`,label:`Topics`,rows:a.map(e=>({text:e.title})),top:this.session.findTop,visible:7,page:7,keepBar:!0,onScroll:e=>{this.session.findTop=e,this.requestUpdate()},selected:e=>e===n,onPress:e=>{this.session.findTopic=e,this.requestUpdate()},onActivate:()=>this.displayFound()})}
      <div class="status" style="${E({left:`24px`})}">
        ${function(e){return`${e} Topics Found`}(a.length)}
      </div>
      <div class="status" style="${E({left:`222px`})}">
        All words, Begin, Auto, Pause
      </div>
      ${o(61,`Clear`,`e`,()=>this.setFindText(``))}
      ${o(91,`Options...`,`O`)} ${o(120,`Find Similar...`,`m`)}
      ${o(149,`Find Now`,`F`)} ${o(178,`Rebuild...`,`R`)}`}displayFound(){let e=yE(this.content,this.found)[this.session.findTopic];e&&this.request({kind:`display`,topic:e.id})}renderList(e){let t=e.rows.slice(e.top,e.top+e.visible),n=t=>e.focused===void 0?e.selected(t):t===e.focused,r=t.findIndex((t,r)=>n(e.top+r));return h`<div
      class="${e.className} list-frame"
      role="listbox"
      aria-label="${e.label}"
      aria-activedescendant="${F(r<0?void 0:`${e.className}-${e.top+r}`)}"
      aria-multiselectable="${F(e.multiple?`true`:void 0)}"
      tabindex="0"
      data-stop
      data-part="${e.className}"
      @wheel="${t=>this.onListWheel(t,e.className,e.top,e.visible,e.rows.length,e.onScroll)}"
    >
      <div class="list-inside">
        ${t.map((t,r)=>{let i=e.top+r,a=e.selected(i);return h`<div
            class="row ${t.second?`second`:``} ${a?`selected`:``} ${n(i)?`focused`:``}"
            id="${e.className}-${i}"
            role="option"
            aria-selected="${a}"
            @pointerdown="${t=>{ok(t.button)&&e.onPress(i,t)}}"
            @mousedown="${sk}"
            @dblclick="${()=>e.onActivate?.()}"
          >
            ${t.text}
          </div>`})}
      </div>
      ${this.renderScrollBar(e.top,e.visible,e.rows.length,e.onScroll,e.page,e.keepBar)}
    </div>`}onListWheel(e,t,n,r,i,a){if(a){let o=this.wheelLeft.get(t)??0;this.wheelLeft.set(t,Ek(e,{top:n,visible:r,count:i,left:o},a))}}renderScrollBar(e,t,n,r,i=t-1,a=!1){return n<=t&&!a?h``:h`<paint-scroll-bar
      orientation="vertical"
      .position="${e}"
      .visible="${t}"
      .content="${n}"
      .arrowStep="${1}"
      .pageStep="${i}"
      ?disabled="${n<=t}"
      @scroll-position="${e=>r?.(Math.round(e.detail))}"
    ></paint-scroll-bar>`}pressFirst(){switch(this.session.tab){case`contents`:this.getSelectedContentsRow()&&this.runContents(`Enter`);break;case`index`:this.displayIndex();break;case`find`:this.displayFound()}}print(){let e=this.getSelectedContentsRow();if(!e)return;let t=e.topic?[e.topic]:function(e,t){let n=t.split(`.`),r=n.map((e,t)=>n.slice(0,t+1).join(`.`));return rD(e,new Set([...r,...iD(e,t)])).filter(e=>e.id.startsWith(`${t}.`)).flatMap(e=>e.topic?[e.topic]:[])}(this.content,e.id);this.request({kind:`print`,topics:t})}renderButton(e,t,n,r,i=!1){return h`<paint-button
      ?default-button="${i}"
      style="${E({left:`${t}px`,top:`${n}px`})}"
      tabindex="${F(e.disabled?void 0:`0`)}"
      aria-disabled="${F(e.disabled?`true`:void 0)}"
      data-stop
      @click="${r}"
      >${e.mnemonic?P(e.caption,e.mnemonic):e.caption}</paint-button
    >`}onKeyDown(e){this.chooser||(e.key===`Escape`?(e.preventDefault(),this.request({kind:`close`})):e.key===`Tab`?this.moveByTab(e):e.key===`Enter`?e.composedPath()[0].localName!==`paint-button`&&(e.preventDefault(),this.pressFirst()):e.altKey?this.onMnemonic(e):this.session.tab===`index`?this.onIndexKey(e):this.session.tab===`find`&&this.onFindKey(e))}moveByTab(e){if(e.preventDefault(),!e.ctrlKey){this.focusNext(e.shiftKey?-1:1);return}let t=TD(this.session.tab,e.shiftKey),n=e.composedPath()[0].classList?.contains(`tabs`);t&&this.chooseTab(t,!n)}onFindKey(e){let t=e.composedPath()[0],n=t.closest?.(`.find-words`);(n||t.closest?.(`.find-topics`))&&(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&mn(e)!==void 0?this.onMnemonic(e):n?this.moveWordFocus(e):this.moveFoundTopic(e))}moveWordFocus(e){let t=rj(this.getWords(),this.session.findText).words.length;if(e.key===` `){e.preventDefault(),e.shiftKey||this.pressWord(this.session.findWordFocus,e.ctrlKey||e.metaKey?`toggle`:`only`);return}let n=[`ArrowDown`,`ArrowUp`,`PageDown`,`PageUp`,`Home`,`End`].includes(e.key)?ck(e.key,this.session.findWordFocus,t,7):void 0;n!==void 0&&(e.preventDefault(),e.shiftKey&&this.pressWord(n,`range`),this.session.findWordFocus=n,this.session.findWordsTop=lk(this.session.findWordsTop,n,7),this.requestUpdate())}moveFoundTopic(e){let t=yE(this.content,this.found).length,n=ck(e.key,this.session.findTopic,t,7);n!==void 0&&(e.preventDefault(),this.session.findTopic=n,this.session.findTop=lk(this.session.findTop,n,7),this.requestUpdate())}onMnemonic(e){let t=mn(e),{tab:n}=this.session,[r,i]=iO(n,this.session.contents.button,this.hasSelection()),a=e=>()=>this.shadowRoot?.querySelector(e)?.focus(),o={[r.mnemonic?.toLowerCase()??``]:r.disabled?void 0:()=>{n===`contents`&&r.caption!==`Display`?this.runContents(r.caption===`Open`?`open`:`close`):this.pressFirst()},p:i.disabled?void 0:()=>this.print(),...n===`index`?{t:()=>{let e=this.shadowRoot?.querySelector(`input`);e?.focus(),e?.select()},c:a(`.index-list`)}:{},...n===`find`?{t:a(`input`),s:a(`.find-words`),c:a(`.find-topics`),e:()=>this.setFindText(``)}:{}},s=t===void 0?void 0:o[t];s&&(e.preventDefault(),s())}onFocusIn(e){let t=e.composedPath()[0];t instanceof HTMLElement&&(this.lastFocus=t),this.markDefaultButton()}onWindowMouseDown(e){let t=e.currentTarget;ak(e.composedPath(),t)||(e.preventDefault(),this.restoreFocus())}restoreFocus(){let e=this.lastFocus;e&&this.shadowRoot?.contains(e)&&!e.hasAttribute(`aria-disabled`)?e.focus({preventScroll:!0}):this.focusTab()}focusNext(e){let t=this.shadowRoot;Tt([...t?.querySelectorAll(`[data-stop], input`)??[]].filter(e=>!e.hasAttribute(`aria-disabled`)),t?.activeElement,e)?.focus()}render(){let{width:e,height:t}=rO(this.session.findShown),{tab:n}=this.session,[r,i]=iO(n,this.session.contents.button,this.hasSelection()),a=aj[n],o=this.getPlace();return h`<paint-window
        modeless
        help
        close
        caption="Help Topics: Paint Help"
        ?inactive="${!this.active||!!this.chooser}"
        style="${E({transform:`translate(${o.x}px, ${o.y}px)`,width:`${e}px`,height:`${t}px`})}"
        @close="${()=>this.request({kind:`close`})}"
        @keydown="${this.onKeyDown}"
        @mousedown="${this.onWindowMouseDown}"
        @focusin="${this.onFocusIn}"
        @focusout="${this.markDefaultButton}"
      >
        <div
          class="content"
          style="${E({width:`${e-6}px`,height:`${t-25}px`})}"
        >
          <div
            class="page"
            style="${E({width:`${e-18}px`,height:`${t-87}px`})}"
          ></div>
          <div
            class="tabs"
            role="tablist"
            tabindex="0"
            data-stop
            data-part="tabs"
            @keydown="${this.onTabKey}"
          >
            ${wD.filter(e=>e!==n).map(e=>this.renderTab(e,!1))}
            ${this.renderTab(n,!0)}
          </div>
          <div
            class="page-edge"
            ?hidden="${a.left!==aj.contents.left}"
          ></div>
          ${n===`contents`?this.renderContents():g}
          ${n===`index`?this.renderIndex():g}
          ${n===`find`?this.renderFind():g}
          ${this.renderButton(r,e-249,t-54,()=>this.pressFirst(),!0)}
          ${this.renderButton(i,e-168,t-54,()=>this.print())}
          ${this.renderButton({caption:`Cancel`,disabled:!1},e-87,t-54,()=>this.request({kind:`close`}))}
        </div>
      </paint-window>
      ${this.chooser?h`<paint-dialog-help-chooser
              .topics="${yE(this.content,this.chooser)}"
              .place="${{x:o.x+cO.x,y:o.y+cO.y}}"
              @help-choose="${e=>{this.chooser=void 0,e.detail?this.request({kind:`display`,topic:e.detail}):this.focusTab()}}"
            ></paint-dialog-help-chooser>`:g}`}renderTab(e,t){let{caption:n,left:r,width:i}=aj[e],a=t?i+4:i;return h`<div
      class="tab ${t?`chosen`:``}"
      role="tab"
      aria-selected="${t}"
      style="${E({left:`${(t?r-2:r)-3}px`,width:`${a}px`})}"
      @pointerdown="${t=>this.pressTab(t,e)}"
      @mousedown="${e=>{e.button===0&&e.preventDefault()}}"
    >
      ${function(e,t){let n=t-2;return rt`<svg width="${e}" height="${t}" aria-hidden="true">
    <path class="light" d="M2 0h${e-4}v1H2zM1 1h1v1H1zM0 2h1v${n}H0z" />
    <path class="face-light" d="M2 1h${e-4}v1H2zM1 2h1v${n}H1z" />
    <path class="dark" d="M${e-2} 2h1v${n}h-1z" />
    <path class="darker" d="M${e-2} 1h1v1h-1zM${e-1} 2h1v${n}h-1z" />
  </svg>`}(a,t?21:18)}
      <span>${n}</span>
    </div>`}};N([y({attribute:!1})],cj.prototype,`session`,void 0),N([y({attribute:!1})],cj.prototype,`content`,void 0),N([y({attribute:!1})],cj.prototype,`place`,void 0),N([y({type:Boolean})],cj.prototype,`active`,void 0),N([b()],cj.prototype,`chooser`,void 0),N([b()],cj.prototype,`found`,void 0),cj=N([v(`paint-dialog-help-topics`)],cj);var lj=`printing-help`,Y=class extends _{static get styles(){return o`
      [hidden] {
        display: none;
      }

      .print-only {
        display: none;
      }

      @media print {
        paint-dialog-help-topics,
        paint-dialog-help-chooser {
          display: none;
        }

        paint-dialog-help-topic,
        paint-dialog-help-topic[hidden],
        .print-only {
          display: block;
        }
      }
    `}constructor(){super(),this.content=pE,this.topicsOpen=!1,this.topicsBehind=!1,this.topicBehind=!1,this.textHeight=0,this.sayingNotFound=!1,this.topicWideWrap=!1,this.afterPrint=()=>this.endPrinting(),this.addEventListener(`keydown`,e=>{e.key===`F1`&&e.preventDefault(),e.stopPropagation()})}connectedCallback(){super.connectedCallback(),this.stopListening=h1(this,(e,t)=>this.onPressElsewhere(e,t)),globalThis.addEventListener(`afterprint`,this.afterPrint)}disconnectedCallback(){super.disconnectedCallback(),this.stopListening?.(),globalThis.removeEventListener(`afterprint`,this.afterPrint),ma(`help`,!1)}setActive(e){this.active=e,ma(`help`,!!e)}getSession(){return this.session??=function(e,t){let n=oO(t);return{tab:n,findShown:n===`find`,contents:function(e){let t=rD(e,new Set);return{expanded:new Set,selected:t[0]?.id,button:aD(t[0]),topicLine:!!t[0]?.topic,top:0}}(e),index:{...vD},findText:``,findTopic:0,findTop:0,findWordsTop:0,findWordFocus:0,history:[]}}(this.content),this.session}endIfClosed(){!this.topicsOpen&&this.topic===void 0&&(this.session=void 0,this.forgetTopicWindow(),this.related=void 0,this.setActive(void 0))}isOpen(){return this.topicsOpen||this.topic!==void 0}showTopics(){this.getSession(),this.topic!==void 0&&(this.topic=void 0,this.forgetTopicWindow()),this.openTopics()}openTopics(){this.topicsOpen||(function(e){e.findShown=e.tab===`find`}(this.getSession()),this.topicsOpenedAt=this.getTopicsPlace(),this.keepPushedPlace()),this.topicsOpen=!0,this.topicsBehind=!1,this.related=void 0,this.setActive(`topics`),this.updateComplete.then(()=>this.topicsWindow?.focusTab(this.session?.tab===`index`))}closeTopics(){this.keepTopicsPlace(),this.topicsOpen=!1,this.topic!==void 0&&!this.topicBehind&&(this.setActive(`topic`),this.topicWindow?.takeFocus()),this.endIfClosed()}display(e,t=!0){let n=this.getSession();t&&(n.history=function(e,t){return[...e,t]}(n.history,e)),this.topicsOpen&&=(this.keepTopicsPlace(),!1),this.topic=e,this.topicRoom=this.getTopicRoom(),this.topicHeight=void 0,this.topicWideWrap=!1,this.topicBehind=!1,this.related=void 0,this.setActive(`topic`),this.updateComplete.then(()=>this.topicWindow?.takeFocus())}closeTopic(){this.topic=void 0,this.forgetTopicWindow(),this.related=void 0,this.topicsOpen&&!this.topicsBehind&&this.setActive(`topics`),this.endIfClosed()}onTopicsRequest(e){switch(e.kind){case`close`:this.closeTopics();break;case`display`:this.display(e.topic);break;case`print`:this.print(e.topics);break;case`not-found`:this.sayNotFound()}}async sayNotFound(){this.sayingNotFound=!0,await T(this,`paint-dialog-message-box`,{title:`Windows Help`,prompt:`The word you have typed is not in the Index. Type another word or select one from the list.`,icon:`information`,layout:`ok`,width:500,place:eO(nO)}),this.sayingNotFound=!1,this.topicsWindow?.focusTab()}onTopicRequest(e){let t=this.getSession();switch(e.kind){case`close`:this.closeTopic();break;case`back`:{let e=ik(t.history),n=e?.at(-1);e&&n!==void 0&&(t.history=e,this.display(n,!1));break}case`topics`:this.openTopics();break;case`related`:this.related=[...vE(this.content,this.topic??``)?.related??[]];break;case`copy`:this.copy(e.text);break;case`print`:this.print(this.topic===void 0?[]:[this.topic]);break;case`minimize`:this.topicBehind=!0,this.setActive(void 0);break;case`maximize`:this.toggleMaximized();break;case`size`:this.topicWidth=e.width,this.topicHeight=e.height,this.topicWideWrap=!1;break;case`text-height`:this.textHeight=e.height}}toggleMaximized(){this.maximized?(this.topicWindow?.setPlace(this.maximized),this.maximized=void 0):this.maximized=this.getTopicPlace(),this.topicWideWrap=!this.maximized}forgetTopicWindow(){this.maximized=void 0,this.topicRoom=void 0,this.topicWidth=void 0,this.topicHeight=void 0,this.topicWideWrap=!1}async copy(e){let t=vE(this.content,this.topic??``),n=e??(t&&function(e){let t=[e.heading??e.title,``];for(let n of e.body)TE(t,n);return`${t.join(`\r
`)}\r
`}(t));if(n!==void 0)try{await navigator.clipboard?.writeText(n)}catch{}}print(e){let t=S(this);t&&e.length!==0&&(this.printing=e,this.updateComplete.then(()=>{t.toggleAttribute(lj,!0),globalThis.print()}))}endPrinting(){S(this)?.toggleAttribute(lj,!1),this.printing=void 0}onPressElsewhere(e,t){let n=e.composedPath();if(!n.includes(this)){if(this.isOpen()&&this.active){this.setActive(void 0);let e=this.shadowRoot&&br(this.shadowRoot);e instanceof HTMLElement&&e.blur()}t&&!n.some(uj)&&this.topicsOpen&&(this.topicsBehind=!0)}}onWindowPress(e){this.setActive(e)}getRoom(){return ca(this)}getLeftTopicsPlace(){let e=this.getRoom(),t=EO();return this.topicsPlace??(t&&{x:e.x+t.x,y:e.y+t.y})}getTopicsPlace(){return nk(this.getLeftTopicsPlace(),this.getRoom(),this.getTopicsSize())}getTopicsSize(){return rO(this.session?.findShown??!1)}keepPushedPlace(){let e=function(e,t,n){return tk(e??rk(t),nk(e,t,n))}(this.getLeftTopicsPlace(),this.getRoom(),this.getTopicsSize());e&&this.storeTopicsPlace(e)}storeTopicsPlace(e){this.topicsPlace=e;let t=this.getRoom();ek({x:e.x-t.x,y:e.y-t.y})}keepTopicsPlace(){let e=tk(this.topicsOpenedAt,this.topicsWindow?.getLeftPlace());e&&this.storeTopicsPlace(e)}getTopicPlace(){let e=this.topicWindow?.getPlace();if(e)return e;let t=this.getRoom(),n=eO(dO.place);return wO({x:t.x+n.x,y:t.y+n.y,width:dO.width,height:0},t)}getTopicBox(){let e=this.getRoom();if(this.maximized)return e;let t=this.topicWidth??dO.width;return{...this.getTopicPlace(),width:t,height:this.topicHeight??fO(this.textHeight,this.topicRoom??this.getTopicRoom(),mO(t))}}getTopicRoom(){let e=this.getRoom();return e.y+e.height-this.getTopicPlace().y}render(){let{session:e}=this;if(!e)return h``;let t=this.topic===void 0?void 0:vE(this.content,this.topic),n=this.getTopicBox();return h`${this.topic===void 0?g:h`<paint-dialog-help-topic
            ?hidden="${this.topicBehind}"
            .topic="${t}"
            ?canGoBack="${e.history.length>1}"
            ?active="${this.active===`topic`}"
            ?maximized="${!!this.maximized}"
            ?blocked="${this.topicsOpen}"
            ?wideWrap="${this.topicWideWrap}"
            .box="${n}"
            .printed="${this.getPrinted()}"
            .room="${this.getRoom()}"
            @pointerdown="${()=>this.onWindowPress(`topic`)}"
            @help-topic="${e=>this.onTopicRequest(e.detail)}"
          ></paint-dialog-help-topic>`}
    ${this.topicsOpen?h`<paint-dialog-help-topics
            ?hidden="${this.topicsBehind}"
            .session="${e}"
            .content="${this.content}"
            .place="${this.getTopicsPlace()}"
            ?active="${this.active===`topics`&&!this.sayingNotFound}"
            @pointerdown="${()=>this.onWindowPress(`topics`)}"
            @help-topics="${e=>this.onTopicsRequest(e.detail)}"
          ></paint-dialog-help-topics>`:g}
    ${this.related?this.renderRelated(n):g} ${this.renderPrinted()}`}renderRelated(e){let t=this.getRoom(),n=wO({x:e.x+e.width,y:e.y+129,...lO},t);return h`<paint-dialog-help-chooser
      .topics="${(this.related??[]).map(e=>vE(this.content,e)).filter(e=>!!e)}"
      .place="${n}"
      @help-choose="${e=>{this.related=void 0,e.detail?this.display(e.detail):this.topicWindow?.takeFocus()}}"
    ></paint-dialog-help-chooser>`}renderPrinted(){return!this.printing||this.topic!==void 0?h``:h`<paint-dialog-help-topic
      class="print-only"
      .printed="${this.getPrinted()}"
    ></paint-dialog-help-topic>`}getPrinted(){return(this.printing??[]).flatMap(e=>{let t=vE(this.content,e);return t?[t]:[]})}};N([y({attribute:!1})],Y.prototype,`content`,void 0),N([b()],Y.prototype,`session`,void 0),N([b()],Y.prototype,`topicsOpen`,void 0),N([b()],Y.prototype,`topicsBehind`,void 0),N([b()],Y.prototype,`topic`,void 0),N([b()],Y.prototype,`topicBehind`,void 0),N([b()],Y.prototype,`textHeight`,void 0),N([b()],Y.prototype,`maximized`,void 0),N([b()],Y.prototype,`active`,void 0),N([b()],Y.prototype,`related`,void 0),N([b()],Y.prototype,`printing`,void 0),N([b()],Y.prototype,`sayingNotFound`,void 0),N([x(`paint-dialog-help-topics`)],Y.prototype,`topicsWindow`,void 0),N([x(`paint-dialog-help-topic`)],Y.prototype,`topicWindow`,void 0),N([b()],Y.prototype,`topicWidth`,void 0),N([b()],Y.prototype,`topicHeight`,void 0),N([b()],Y.prototype,`topicWideWrap`,void 0),Y=N([v(`paint-help`)],Y);function uj(e){return e instanceof Element&&(e.localName===`paint-menu`||e.localName===`paint-context-menu`)}var dj=`For Help, click Help Topics on the Help Menu.`,fj=class extends _{static get styles(){return o`
      :host {
        --button-face: rgb(192 192 192);
        /*
         * The system's light colour of 3D edges, between the face and the
         * white of --button-light. Measured in Windows 95 Paint at True
         * Color: the outer upper and left line of windows, menus, the arrows
         * and the thumb of scroll bars and the arrows of combo boxes, the
         * inner upper and left line of push buttons and of title bar buttons
         * (their inner lower and right line while they are pushed), the
         * inner lower and right line of fields, of the picture's frame and
         * of the thumbnail's picture, and the light part of the inner ring
         * of option buttons. A screen of 256 colours shows the face colour
         * there instead.
         */
        --button-face-light: rgb(223 223 223);
        --button-light: white;
        --button-dark: rgb(128 128 128);
        --button-darker: black;
        --button-text: black;
        --canvas: rgb(128 128 128);
        --disabled-text: rgb(128 128 128);
        --highlight: rgb(0 0 128);
        --highlight-text: white;
        --highlight-disabled-text: rgb(128 128 128);
        --disabled-text-backdrop: white;
        --selected-background: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAAAAABX3VL4AAAADklEQVQIHWP4f4DhwH8ACoADf16N/DIAAAAASUVORK5CYII=');

        --z-index-menu: 10;
        --z-index-dialog: 20;

        font-family:
          -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica,
          Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji',
          'Segoe UI Symbol';
        font-size: 9pt;

        display: inline-flex;
        flex-direction: column;
        /*
         * The windows of the application are placed on it, and its dialogs
         * cover it and nothing of the page around it: the application stands
         * for the screen of Windows 95. A page may place them on a box of its
         * own around the application instead, with "position: static" on it,
         * as the application's own page does on its body: the browser's view
         * then stands for the screen, see getAppRoom(). Placed on the
         * application, the windows are clipped by every box around it whose
         * overflow is not "visible" (one that scrolls, or one with "overflow:
         * hidden" or "clip"), and by the application itself with such an
         * overflow, also a dialog wider than the application, which such a
         * box without a position of its own did not clip before. Dragging
         * the dialog back inside brings the part that was cut off into reach.
         */
        position: relative;
        /*
         * Measured in Windows 95 Paint: the window can be made no smaller
         * than 275 by 400 pixels, with its frame of 4 pixels on each side
         * and its title bar in the 18 rows above the menu bar. What lies
         * inside, 267 by 374 pixels, holds every tool, the options, all
         * colours and the menu bar's titles; the bars are never cut.
         */
        min-width: 267px;
        min-height: 374px;
        background-color: var(--canvas);
        color: var(--button-text);
        isolation: isolate;

        user-select: none;
        -webkit-user-select: none;
        cursor: default;

        -webkit-tap-highlight-color: transparent;
      }

      @media (prefers-color-scheme: dark) {
        :host {
          --button-face: rgb(64 64 64);
          /* Not measured: the dark scheme keeps the face colour here. */
          --button-face-light: rgb(64 64 64);
          --button-light: rgb(128 128 128);
          --button-dark: rgb(32 32 32);
          --button-text: white;
          --canvas: rgb(32 32 32);
          --disabled-text: rgb(64 64 64);
          --highlight: rgb(0 0 128);
          --highlight-text: white;
          --highlight-disabled-text: rgb(128 128 128);
          --disabled-text-backdrop: rgb(192 192 192);
          --selected-background: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAAAAABX3VL4AAAADklEQVQIHWNocGBwaAAABIYBga3c92oAAAAASUVORK5CYII=');
        }
      }

      /*
       * Printed, the application shows nothing but the picture, in its own
       * box, without a background: no bar, window or menu, also none that
       * a rule of its own shows on the screen. A page that embeds it prints
       * its own content around it as it is.
       */
      @media print {
        :host {
          background: none;
        }

        :host > :not(div.layout),
        div.layout > :not(div.work-area),
        div.work-area > :not(paint-canvas) {
          display: none !important;
        }

        /*
         * A topic of the help prints instead of the picture, whatever else
         * the rules above hide or show, in the application's place on the
         * page, which prints as it is. The application grows with the
         * printed text, so that it prints complete, over what follows it
         * where the page keeps it to a box; whether it runs over pages
         * depends on the page around it.
         */
        :host([printing-help]) {
          display: block !important;
          height: auto !important;
          overflow: visible !important;
          z-index: 1 !important;
          background: none !important;
        }

        :host([printing-help]) > div.layout,
        :host([printing-help]) paint-canvas {
          display: none !important;
        }

        :host([printing-help]) > paint-help.help {
          display: block !important;
        }
      }

      /*
       * The bars and the picture's area are laid out in a grid of their
       * own, whose rows do not depend on the display that a page gives the
       * application: with a block's display or without a height the area
       * would otherwise get no height at all. The grid is at least the
       * application's least size, also where a page lets the application
       * be smaller, which it then overflows.
       */
      div.layout {
        box-sizing: border-box;
        height: 100%;
        min-width: 267px;
        min-height: 374px;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto auto minmax(0, 1fr) auto auto;
      }

      div.layout > paint-menu-bar {
        grid-row: 1;
      }

      div.layout > paint-tool-bar {
        grid-row: 2;
      }

      div.work-area ~ paint-tool-bar {
        grid-row: 4;
      }

      div.layout > paint-status-bar {
        grid-row: 5;
      }

      div.work-area {
        grid-row: 3;
        overflow: hidden;
        display: flex;
      }

      div.work-area > paint-canvas {
        flex: 1;
      }

      div.work-area > paint-tool-bar {
        width: 57px;
        min-width: 57px;
      }

      paint-tool-bar {
        display: flex;
        flex-direction: column;
      }

      paint-tool-bar.color-box {
        height: 49px;
        justify-content: space-between;
      }

      paint-tool-bar.color-box paint-color-box {
        margin-top: 7px;
      }

      /*
       * Measured in Windows 95 Paint: docked at the top, the colour box's row
       * begins with the line of grey and white below the menu bar, and its
       * content lies 2 rows below it as at the bottom below the line there.
       */
      paint-tool-bar.color-box.top {
        justify-content: flex-start;
      }

      /*
       * Measured in Windows 95 Paint: docked at the right, the tool box is
       * the left one moved over, but its lines at the top and at the bottom
       * lie one column further right.
       */
      paint-tool-bar.right paint-ruler {
        position: relative;
        left: 1px;
      }

      paint-ruler {
        z-index: 1;
      }

      paint-tool-box {
        margin-top: -2px;
        flex: 1;
      }
    `}constructor(){super(),this.areaText=``,this.coordinateText=``,this.helpText=dj,this.isMenuBarActive=!1,this.drawingContext=p1(),this.beforeUnloadListener=e=>this.onBeforeUnload(e),this.keyDownListener=e=>this.onKeyDown(e),this.resizeListener=()=>this.requestUpdate(),this.previousTitle=``,this.areaText=``,this.coordinateText=``,this.helpText=dj,this.drawingContext.history=new SS(this.drawingContext),this.addEventListener(`set-help-text`,(e=>{let t=this.shadowRoot?.querySelector(`paint-menu-bar`);(!t||t.takesHelpText(e))&&(this.helpText=e.detail??dj)})),this.addEventListener(`menu-bar-active`,(e=>{this.isMenuBarActive=e.detail,e.detail&&_7()})),this.addEventListener(`coordinate`,(e=>{this.isMenuBarActive||(this.coordinateText=e.detail?`${e.detail.x},${e.detail.y}`:``)})),this.addEventListener(`area`,(e=>{this.areaText=e.detail?`${e.detail.width}x${e.detail.height}`:``})),this.addEventListener(`drawing-context-changed`,(e=>{let t=e.detail;(function(e){e.magnifierSize!==1&&e.tool.instance instanceof d_&&(e.tool=E_,e.text.active=!1,cg(e))})(t),this.drawingContext=t})),this.addEventListener(`invoke-action`,(e=>{e.detail(this.drawingContext)})),this.addEventListener(`open-context-menu`,(e=>{this.shadowRoot?.querySelector(`paint-menu-bar`)?.close(),this.selectionMenuPosition=e.detail})),this.addEventListener(`close-context-menu`,()=>{this.selectionMenuPosition=void 0}),this.addEventListener(`canvas-ready`,()=>function(e){`launchQueue`in window&&window.launchQueue.setConsumer(async t=>{let[n]=t.files;n&&await lS(await n.getFile(),n,e)})}(this.drawingContext)),function(e){e.addEventListener(`dragover`,t=>{t.preventDefault(),!eC(t,e)&&t.dataTransfer&&(t.dataTransfer.dropEffect=`none`)}),e.addEventListener(`drop`,async t=>{t.preventDefault();let{dataTransfer:n}=t;n&&eC(t,e)&&await tC(function(e){return[...e.items].filter(({kind:e})=>e===`file`).map(e=>({folder:function(e){let t=e.webkitGetAsEntry?.();return t?.isDirectory?t.name:void 0}(e),file:e.getAsFile(),handle:`getAsFileSystemHandle`in e?e.getAsFileSystemHandle().catch(()=>null):Promise.resolve(null)}))}(n),e.drawingContext)})}(this),G.filter=TS,this.registerHotkeys(dE)}registerHotkeys(e){e.filter(e=>!(`separator`in e&&e.separator)).forEach(e=>{`entries`in e&&Array.isArray(e.entries)&&this.registerHotkeys(e.entries),`shortcut`in e&&typeof e.shortcut==`string`&&G(function(e){return e=e.replace(/(Ctrl\+(\S+))/g,`$1,⌘+$2`),e=e.replace(/Shft/g,`shift`),e=e.replace(/PgUp/g,`pageup`),e=e.replace(/PgDn/g,`pagedown`)}(e.shortcut),()=>!C(this)||(!w(this)&&!f_(this.drawingContext)&&!B(this.drawingContext)?.keepsShortcuts()&&this.canActionExecute(e,this.drawingContext)&&this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e.instance?.execute.bind(e.instance),bubbles:!0,composed:!0})),!1))})}canActionExecute(e,t){return e.instance?!e.instance.canExecute||e.instance.canExecute(t):!1}render(){return h`
      <div class="layout">
        <paint-menu-bar
          .entries="${dE}"
          .drawingContext="${this.drawingContext}"
        ></paint-menu-bar>
        ${this.renderDockedColorBox(`top`)}
        <div class="work-area">
          ${this.renderDockedToolBox(`left`)}
          <paint-canvas
            .drawingContext="${this.drawingContext}"
            .menuBarActive="${this.isMenuBarActive}"
          ></paint-canvas>
          ${this.renderDockedToolBox(`right`)}
        </div>
        ${this.renderDockedColorBox(`bottom`)}
        ${this.drawingContext.view.statusBar?h` <paint-status-bar
              helpText="${this.helpText}"
              coordinateText="${this.coordinateText}"
              areaText="${this.areaText}"
            ></paint-status-bar>`:``}
      </div>
      ${this.drawingContext.view.textToolbar?h` <paint-dialog-text-toolbar
            .drawingContext="${this.drawingContext}"
          ></paint-dialog-text-toolbar>`:``}
      ${this.renderFloatingBar(`toolBox`)}
      ${this.renderFloatingBar(`colorBox`)}
      ${cl(this.drawingContext)?h` <paint-dialog-thumbnail
            .drawingContext="${this.drawingContext}"
          ></paint-dialog-thumbnail>`:``}
      <paint-help class="help"></paint-help>
      <paint-context-menu
        label="Selection"
        isSelectionMenu
        .entries="${fE}"
        .drawingContext="${this.drawingContext}"
        .position="${this.selectionMenuPosition}"
      ></paint-context-menu>
    `}isDockedAt(e,t){let{view:n}=this.drawingContext,r=n[mo(e)];return n[e]&&r.docked&&r.side===t}renderDockedToolBox(e){return this.isDockedAt(`toolBox`,e)?h` <paint-tool-bar
          class="${e}"
          @pointerdown="${e=>b6(this,`toolBox`,e)}"
        >
          <paint-ruler></paint-ruler>
          <paint-tool-box
            .drawingContext="${this.drawingContext}"
            style="${E({"margin-top":`${v6(this,`toolBox`)-2}px`})}"
          ></paint-tool-box>
          <paint-ruler></paint-ruler>
        </paint-tool-bar>`:``}renderDockedColorBox(e){return this.isDockedAt(`colorBox`,e)?this.renderColorRow(e):``}renderColorRow(e){let t=h`<paint-color-box
      .drawingContext="${this.drawingContext}"
      style="${E({"margin-left":`${v6(this,`colorBox`)}px`})}"
    ></paint-color-box>`,n=h`<paint-ruler></paint-ruler>`;return h` <paint-tool-bar
      class="color-box ${e}"
      @pointerdown="${e=>b6(this,`colorBox`,e)}"
    >
      ${e===`top`?[n,t]:[t,n]}
    </paint-tool-bar>`}renderFloatingBar(e){let{view:t}=this.drawingContext;return t[e]&&!t[mo(e)].docked?h`<paint-dialog-floating-bar
          .bar="${e}"
          .drawingContext="${this.drawingContext}"
        ></paint-dialog-floating-bar>`:``}updated(){this.dispatchTitleChangeEvent()}dispatchTitleChangeEvent(){this.previousTitle!==this.drawingContext.document.title&&(this.previousTitle=this.drawingContext.document.title,this.dispatchEvent(new CustomEvent(`titlechange`,{detail:{title:this.drawingContext.document.title},composed:!0,bubbles:!0})))}onBeforeUnload(e){w9(this.drawingContext)&&(e.preventDefault(),e.returnValue=``)}onKeyDown(e){if(!C(this)||w(this))return;if(ES(e)){e.preventDefault(),f_(this.drawingContext)||this.shadowRoot?.querySelector(`paint-help`)?.showTopics();return}let t=function(e){return r5(e)}(e);if(t!==0&&function(e,t){let{selection:n,tool:r}=e;if(!n)return!1;let i=function(e,t){let n=e=>t>0?e*2:Math.ceil(e/2),r=n(e.width),i=n(e.height);return{x:e.x+Math.trunc((e.width-r)/2),y:e.y+Math.trunc((e.height-i)/2),width:r,height:i}}(n,t);return Math.max(i.width,i.height)>iC?!0:f_(e)&&!r.instance?.onScaleWhileHeld?.(e)?!1:(vh(e),ym(e,!0),(i.width!==n.width||i.height!==n.height)&&bm(e,i),!0)}(this.drawingContext,t)){e.preventDefault(),k(this);return}let n=r5(e);n!==0&&function(e,t){let{tool:n,brush:r}=e,i=(e,n=1)=>Math.max(n,e+t);switch(n.size){case`line-width`:return e.lineWidth=i(e.lineWidth),!0;case`pencil`:return e.pencilSize=i(e.pencilSize),!0;case`brush`:return e.brush={...r,size:i(r.size)},!0;case`eraser`:return e.eraserSize=i(e.eraserSize),!0;case`airbrush`:return e.airbrushSize=i(e.airbrushSize,e5),!0;default:return!1}}(this.drawingContext,n)&&(e.preventDefault(),this.drawingContext.shiftKey=e.shiftKey,k(this))}connectedCallback(){super.connectedCallback(),window.addEventListener(`beforeunload`,this.beforeUnloadListener),window.addEventListener(`keydown`,this.keyDownListener),window.addEventListener(`resize`,this.resizeListener),function(e){Sr.size===0&&(window.addEventListener(`pointerdown`,ni,!0),window.addEventListener(`focusin`,ri,!0)),Sr.add(e),e.addEventListener(`pointerdown`,ii,!0),e.addEventListener(`focusin`,ai,!0),e.addEventListener(`focusout`,oi,!0),Tr({kind:`connect`,app:e,onBody:Er(document.activeElement??void 0)})}(this),this.stopRecentFiles=function(e){return h7.add(e),()=>h7.delete(e)}(()=>this.shadowRoot?.querySelector(`paint-menu-bar`)?.requestUpdate()),_7()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`beforeunload`,this.beforeUnloadListener),window.removeEventListener(`keydown`,this.keyDownListener),window.removeEventListener(`resize`,this.resizeListener),function(e){e.removeEventListener(`pointerdown`,ii,!0),e.removeEventListener(`focusin`,ai,!0),e.removeEventListener(`focusout`,oi,!0),Sr.delete(e),Sr.size===0&&(window.removeEventListener(`pointerdown`,ni,!0),window.removeEventListener(`focusin`,ri,!0)),Tr({kind:`disconnect`,app:e})}(this),this.stopRecentFiles?.()}};N([b()],fj.prototype,`areaText`,void 0),N([b()],fj.prototype,`coordinateText`,void 0),N([b()],fj.prototype,`helpText`,void 0),N([b()],fj.prototype,`isMenuBarActive`,void 0),N([b()],fj.prototype,`drawingContext`,void 0),N([b()],fj.prototype,`selectionMenuPosition`,void 0),fj=N([v(`paint-app`)],fj);function pj(e,t,n,r=!1){e?.onDragCancel?.(t,n,r)||(e?.onCancel?.(t),A(t.previewContext),t.history?.revert())}function mj({text:e}){let{x:t=0,y:n=0,width:r=0,height:i=0}=e;return{x:t,y:n,width:r,height:i}}function hj(e){e.history?.commit(mj(e))}var gj={right:j.leftRight,bottom:j.upDown,corner:j.fallingDiagonal};function _j(e){return Math.floor((e-1)/2)}function vj(e,t,n){return Math.max(t,Math.min(n,e))}function yj({heldHandle:e,cancelled:t,menuBarActive:n,spotPointer:r,toolPointer:i}){return e||(t||n?`default`:r??i??`default`)}function bj({menuBarActive:e,spotPointer:t}){return e?`default`:t??``}function xj({cancelled:e,menuBarActive:t,spotPointer:n}){return!n&&!e&&!t}function Sj(e,{width:t,height:n},r){let{history:i}=e;if(r){let t=Cj(e);i?.keepShownPixels(t,!0)}mC(e,t,n),i?.commit(),r&&i?.wipeLeftPixels()}function Cj({canvas:e,context:t,previewContext:n}){if(!e||!t||!n)return[];let{width:r,height:i}=e,a=n.getImageData(0,0,r,i),o=t.getImageData(0,0,r,i);for(let e=0;e<o.data.length;e+=4)a.data[e+3]>0&&(o.data.set(a.data.subarray(e,e+3),e),o.data[e+3]=255);return t.putImageData(o,0,0),wj(a)}function wj({data:e,width:t,height:n}){let r=[];for(let i=0;i<n;i++){let n=-1;for(let a=0;a<=t;a++){let o=a<t&&e[4*(i*t+a)+3]>0;o&&n<0?n=a:!o&&n>=0&&(r.push({x:n,y:i,width:a-n,height:1}),n=-1)}}return r}function Tj({width:e,height:t},n){let r=e*n-1,i=t*n-1;return r===0||i===0?[]:[{x:0,y:0,width:r+1,height:1},{x:0,y:i,width:r,height:1},{x:0,y:1,width:1,height:i-1},{x:r,y:1,width:1,height:i-1}].filter(e=>e.width>0&&e.height>0)}function Ej(e,t){return eM(e-t)}function eM(e){return(e%2+2)%2}var tM=1.4,nM=.7,rM={touches:[],spent:!1};function iM(e){let{pan:t}=e,n=oM(e);if(!t||!n)return{state:e};let r=cM(...n),i={x:Math.trunc(t.anchor.x-r.x),y:Math.trunc(t.anchor.y-r.y)},a={x:t.anchor.x-i.x,y:t.anchor.y-i.y},o={...t,anchor:a,moved:[]},s=sM(...n),c=aM(t.pinch,s);if(c===t.pinch.zoom||c!==t.pinch.asked){let n={...t.pinch,asked:c},r={...e,pan:{...o,pinch:n}};return c!==t.pinch.zoom&&t.moved.length===2?{state:r,scrollBy:i,again:!0}:{state:r,scrollBy:i}}let l={...t.pinch,zoom:c,changeDistance:s};return{state:{...e,pan:{...o,pinch:l}},scrollBy:i,zoom:{zoom:c,midpoint:r}}}function aM({startZoom:e,startDistance:t,zoom:n,changeDistance:r},i){let a=i/r;return a<tM&&a>nM?n:function(e){let t=t=>Math.abs(Math.log(t/e));return p_.reduce((e,n)=>t(n)<t(e)?n:e)}(e*i/t)}function oM({pan:e,touches:t}){let[n,r]=(e?.ids??[]).map(e=>t.find(t=>t.id===e)?.point);return n&&r?[n,r]:void 0}function sM(e,t){return Math.max(Math.hypot(e.x-t.x,e.y-t.y),1)}function cM(e,t){return{x:(e.x+t.x)/2,y:(e.y+t.y)/2}}var lM=8;function uM({x:e,y:t,color:n},r,i){let a=i?mu(n):void 0;if(!a)return{"background-color":n};let o=ou(a),s=``;for(let e=0;e<lM;e++)for(let t=0;t<lM;t++)su(o,t,e)&&(s+=`M${t} ${e}h1v1h-1z`);let c=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="#fff"/><path d="${s}"/></svg>`,l=lM*r,u=e=>`${-((e%lM+lM)%lM)*r}px`;return{"background-image":`url("data:image/svg+xml,${encodeURIComponent(c)}")`,"background-size":`${l}px ${l}px`,"background-position":`${u(e)} ${u(t)}`,"background-origin":`border-box`}}var dM=o`
  -webkit-font-smoothing: auto;
  -moz-osx-font-smoothing: auto;
  text-rendering: auto;
  font-kerning: auto;
  font-feature-settings: normal;
  font-variant: normal;
  font-variation-settings: normal;
  font-optical-sizing: auto;
  font-stretch: normal;
  font-synthesis: initial;
  letter-spacing: normal;
  word-spacing: normal;
  text-transform: none;
  text-indent: 0;
  text-align: start;
  tab-size: 8;
  word-break: normal;
  hyphens: manual;
  direction: ltr;
`,fM=10;function pM({at:e},t){return Math.abs(t.x-e.x)<=fM&&Math.abs(t.y-e.y)<=fM}var mM=new Set([o1,i1]),X=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.inCanvas=!1,this.pointerPlace=new vd,this.menuBarActive=!1,this.startSize=Ec(),this.canvasWidth=this.startSize.width,this.canvasHeight=this.startSize.height,this.pointerDown=!1,this.textBoxHeld=!1,this.textBoxEnded=!1,this.cancelled=!1,this.keptPressPosition=!1,this.previewColor=`primary`,this.lastPointerEventTime=0,this.toolSize=``,this.wheelRemainder={x:0,y:0},this.touches=rM,this.awaitsLayout=!1,this.scrollBars={horizontal:!1,vertical:!1},this.pointerMoveListener=e=>this.throttledPointerMove(e),this.pointerUpListener=e=>this.onPointerUp(e),this.pointerCancelListener=e=>{this.dropTextEnd(e),this.releaseTouchPan(e)||(this.onTextBoxPointerCancel(e),this.pointerDown&&e.pointerId===this.pressPointer&&this.tool?.onPointerCancel?.(this.drawingContext))},this.deactivationListener=({type:e})=>{let t=this.pointerDown||!!this.pictureDrag,n=this.touches.touches.length>0;(e===`blur`||document.hidden)&&t&&!n&&this.cancel()},this.onPressDuringIgnoredButton=e=>{let t=m8(e,{isDragging:this.pointerDown||!!this.pictureDrag,isOnPicture:e.target===this.drawingContext.canvas});t&&(this.pressFromMove=e,t===`picture`?this.onPointerDown(e):this.onMarginPointerDown(e))}}get isPointerHeld(){return this.pointerDown||this.cancelled||!!this.pictureDrag}get holdsTextBox(){return this.textBoxHeld}get endsTextBox(){return!!this.textEnd}get holdsTypedText(){return this.drawingContext.text.active&&!!this.textArea?.textarea?.value}get holdsDeletedText(){return this.drawingContext.text.active&&!!this.textArea?.heldText&&!this.textArea.textarea?.value}get endedTextBoxDrag(){return this.textBoxEnded}get scrollPosition(){let{magnifierSize:e}=this.drawingContext,t=this.shadowRoot?.querySelector(`.scroll-container`);return{x:Math.floor((t?.scrollLeft??0)/e),y:Math.floor((t?.scrollTop??0)/e)}}get scrollOffset(){let e=this.shadowRoot?.querySelector(`.scroll-container`);return{x:e?.scrollLeft??0,y:e?.scrollTop??0}}get viewSize(){let e=this.scrollContainer;return{width:e?.clientWidth??0,height:e?.clientHeight??0}}static get styles(){return o`
      :host {
        height: 100%;

        box-sizing: border-box;
        border: 1px solid var(--button-dark);
        border-bottom-color: var(--button-light);
        border-right-color: var(--button-light);

        overflow: hidden;
      }

      /* The canvases draw the user's text, see userTextStyles. */
      canvas {
        ${dM}
      }

      /*
       * The scroll bars lie inside the inner edge of the frame, the vertical
       * one to the right of the picture and the horizontal one below it. A
       * bar that is not needed takes no room. Measured in Windows 95 Paint:
       * where both bars meet, a square of the button face fills the corner;
       * at True Color the frame's inner edge is black above and left and the
       * light edge colour below and right.
       */
      div.frame {
        height: 100%;

        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        border-bottom-color: var(--button-face-light);
        border-right-color: var(--button-face-light);

        overflow: hidden;

        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        grid-template-rows: minmax(0, 1fr) auto;
      }

      /*
       * The area still scrolls by itself, with the wheel, the keyboard or
       * when an element is scrolled into view, but it shows the scroll bars
       * of the application instead of those of the browser.
       */
      div.scroll-container {
        overflow: auto;
        touch-action: none;
        scrollbar-width: none;
        /* What lies in the area can be as large as the area shows. */
        container-type: size;
      }

      div.scroll-container::-webkit-scrollbar {
        display: none;
      }

      paint-scroll-bar[orientation='horizontal'] {
        grid-row: 2;
        grid-column: 1;
      }

      paint-scroll-bar[orientation='vertical'] {
        grid-row: 1;
        grid-column: 2;
      }

      div.scroll-bar-corner {
        grid-row: 2;
        grid-column: 2;
        background-color: var(--button-face);
      }

      div.document {
        vertical-align: top;
        display: inline-grid;
        grid-template-columns: 3px auto 3px;
        grid-template-rows: 3px auto 3px;
      }

      /*
       * Measured in Windows 95 Paint: while a box is selected, by the Select
       * or the Free-Form Select tool, pasted or moved, the eight handles of
       * the picture are not drawn, and a press where they would be takes no
       * handle: the status bar shows no size, the picture keeps its size and
       * the box stays selected as it was. An open box for a text leaves
       * them as they are. They keep their place here, so that the picture
       * does not move.
       */
      paint-handle {
        place-self: center;
        visibility: var(--picture-handles);
      }

      /* The handles in the middle of a side are given their place. */
      paint-handle.row-middle {
        align-self: start;
      }

      paint-handle.column-middle {
        justify-self: start;
      }

      /*
       * The handles that give the picture another size show what they do,
       * unless the pointer is the one of the frame of a selected box that
       * lies above them, or the one of a drag.
       */
      div.document:not(.fixed-cursor) paint-handle[data-handle] {
        cursor: var(--handle-cursor);
      }

      canvas,
      paint-text-area,
      paint-grid {
        grid-row: 2;
        grid-column: 2;
      }

      canvas {
        image-rendering: pixelated;
        transform-origin: top left;
      }

      canvas.preview,
      canvas.band {
        pointer-events: none;
      }

      /*
       * The outline of the next box while a button is held next to an open
       * box for a text, see textEnd: its dots invert whatever shows under
       * them, also the text and the frame of the open box. The layer is
       * only there while that button is held.
       */
      canvas.band {
        mix-blend-mode: difference;
      }

      /*
       * The box under the pointer must not take part in the layout: a box
       * that is larger than the picture would make the picture's cell of the
       * grid larger. So an element without a size marks the upper left corner
       * of the picture, and the box lies in an area of the picture's size
       * that is positioned from there and cuts off what is outside of it.
       * The frame of a selected box is positioned the same way. It reaches
       * beyond the picture if the box lies at its edge.
       */
      div.tool-cursor-anchor,
      div.selection-frame,
      div.picture-outline {
        grid-row: 2;
        grid-column: 2;
        place-self: start;
        position: relative;
        width: 0;
        height: 0;
        pointer-events: none;
      }

      div.selection-frame div {
        position: absolute;
      }

      /*
       * A box that is dragged out of the picture takes its frame along.
       * Measured in Windows 95 Paint: the frame shows wherever the box lies,
       * also next to the picture and for a box that has left the picture
       * altogether. The pixels of the box only show in the picture.
       *
       * The frame is cut off where the area ends that can be scrolled to:
       * the strip around the picture, or what the window shows if that is
       * more. So the frame never makes that area larger. The outline of the
       * picture as it will be, which shows while a handle of the picture is
       * dragged, lies in such an area as well.
       */
      div.selection-frame div.area,
      div.picture-outline div.area {
        position: absolute;
        top: -3px;
        left: -3px;
        overflow: hidden;
      }

      /*
       * The line of the frame: of a box filled with squares of four by four
       * pixels, dark and light in turns, only the outermost pixels show.
       */
      div.selection-frame div.line {
        background-image: conic-gradient(
          rgb(0 0 128) 25%,
          white 0 50%,
          rgb(0 0 128) 0 75%,
          white 0
        );
        background-size: 8px 8px;
      }

      /*
       * The outline of a box that is being stretched, and that of the
       * picture while one of its handles is dragged, inverts every second
       * pixel of what lies under it: white takes a color away from white,
       * and nothing is painted in between.
       */
      div.outline-stroke {
        position: absolute;
        background-image: conic-gradient(
          white 25%,
          transparent 0 50%,
          white 0 75%,
          transparent 0
        );
        background-size: 2px 2px;
        mix-blend-mode: difference;
      }

      div.selection-frame div.line {
        clip-path: polygon(
          evenodd,
          0 0,
          100% 0,
          100% 100%,
          0 100%,
          0 0,
          1px 1px,
          1px calc(100% - 1px),
          calc(100% - 1px) calc(100% - 1px),
          calc(100% - 1px) 1px,
          1px 1px
        );
      }

      div.selection-frame div.handle {
        width: 3px;
        height: 3px;
        background-color: rgb(0 0 128);
      }

      div.tool-cursor-area {
        position: absolute;
        top: 0;
        left: 0;
        overflow: hidden;
      }

      div.tool-cursor {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        border: 1px solid black;
      }

      /*
       * Measured in Windows 95 Paint: the frame of the Magnifier is a line
       * of one pixel that inverts what lies under it.
       */
      div.magnifier-frame {
        position: absolute;
        box-sizing: border-box;
        border: 1px solid white;
        mix-blend-mode: difference;
      }

      /*
       * Printed, the picture lies at the upper left of the area, in its own
       * size and never larger than the area, whatever the zoom and wherever
       * the area is scrolled to. A box that is still selected or a text that
       * is still open, which lie on the second canvas, print with it at
       * their places. Nothing else of the area prints.
       */
      @media print {
        :host,
        * {
          border: 0 !important;
        }

        :host {
          position: relative;
        }

        :not(div.frame, div.scroll-container, div.document, canvas),
        canvas.band {
          display: none !important;
        }

        /* The canvases are placed on the area, not on its scrolled part. */
        div.scroll-container {
          container-type: normal;
        }

        canvas.main,
        canvas.preview {
          position: absolute;
          top: 0;
          left: 0;
          width: auto;
          height: auto;
          max-width: 100%;
          max-height: 100%;
          transform: none !important;
        }
      }
    `}get isPointerOverPicture(){return this.pointerPlace.isOverPicture}willUpdate(e){e.has(`menuBarActive`)&&(this.pointerPlace.setMenuBarActive(this.menuBarActive),!this.menuBarActive&&e.get(`menuBarActive`)&&(this.tool?.onWindowChange?.(this.drawingContext),this.showKeptMark()));let t=this.drawingContext.tool.instance,n=function(e){let{tool:t,brush:n}=e;switch(t.size){case`line-width`:return`${e.lineWidth}`;case`pencil`:return`${e.pencilSize}`;case`brush`:return`${n.type} ${n.size}`;case`eraser`:return`${e.eraserSize}`;case`airbrush`:return`${e.airbrushSize}`;default:return``}}(this.drawingContext),r=t===this.tool&&n!==this.toolSize;this.toolSize=n,r&&this.lastPointerPosition&&!this.cancelled&&!this.pictureDrag&&this.onPointerMove({...this.lastPointerPosition,shiftKey:this.drawingContext.shiftKey}),this.noteShownBars();let{magnifierSize:i,selection:a}=this.drawingContext,o=this.magnifierSize!==void 0&&i!==this.magnifierSize;o&&(this.keepScrollPosition(this.magnifierSize??1),this.awaitsLayout=!0,this.magnifierFrame=void 0),this.magnifierSize=i,o&&a&&this.finishTool(),t!==this.tool&&(this.textEnd?this.endText():this.pointerDown&&this.cancel(),this.toolCursor=void 0,this.magnifierFrame=void 0,this.finishTool(),A(this.drawingContext.previewContext),this.tool=t)}noteShownBars(){let{toolBox:e,colorBox:t}=this.drawingContext.view,n=`${e} ${t}`;this.shownBars!==void 0&&n!==this.shownBars&&this.tool?.onWindowChange?.(this.drawingContext),this.shownBars=n}keepScrollPosition(e){let t=this.scrollContainer;!this.pendingScroll&&t&&(this.pendingScroll={x:Math.floor(t.scrollLeft/e),y:Math.floor(t.scrollTop/e)})}scrollToPendingPosition(e){let t=this.scrollContainer;if(this.pendingScroll&&t){let{magnifierSize:e}=this.drawingContext;t.scrollLeft=this.pendingScroll.x*e,t.scrollTop=this.pendingScroll.y*e,this.syncScrollBars()}e&&(this.pendingScroll=void 0)}forgetTool(){this.tool=void 0}finishTool(){this.tool?.onFinish?.(this.drawingContext)&&this.drawingContext.history?.commit(this.tool.getStepBox?.())}getScreenSize(){let{canvas:e,magnifierSize:t}=this.drawingContext;return{width:`${(e?.width??this.canvasWidth)*t}px`,height:`${(e?.height??this.canvasHeight)*t}px`}}render(){let{magnifierSize:e}=this.drawingContext,t=E({transform:`scale(${e})`}),{width:n,height:r}=this.getScreenSize(),i=E({width:n,height:r,"--grid-size":`${e}px`}),a=E({"grid-template-columns":`3px ${n} 3px`,"grid-template-rows":`3px ${r} 3px`,"--picture-handles":this.drawingContext.selection?`hidden`:`visible`});return h`
      <div class="frame">
        <div
          class="scroll-container"
          id="picture-area"
          @scroll="${this.onScroll}"
          @pointerdown="${this.onMarginPointerDown}"
          @pointermove="${this.onPressDuringIgnoredButton}"
          @contextmenu="${this.onMarginContextMenu}"
          @lostpointercapture="${this.onLostPointerCapture}"
        >
          <div class="document" style="${a}">
            <paint-handle disabled></paint-handle>
            <paint-handle
              disabled
              class="column-middle"
              style="${E(this.getMiddleHandleStyle(`column`))}"
            ></paint-handle>
            <paint-handle disabled></paint-handle>
            <paint-handle
              disabled
              class="row-middle"
              style="${E(this.getMiddleHandleStyle(`row`))}"
            ></paint-handle>
            <!-- contains the actual drawing -->
            <canvas
              class="main"
              width="${this.canvasWidth}"
              height="${this.canvasHeight}"
              style="${t}"
              @pointerdown="${this.onPointerDown}"
              @contextmenu="${e=>e.preventDefault()}"
              @pointerenter="${this.onPointerEnter}"
              @pointerleave="${this.onPointerLeave}"
            ></canvas>
            <!-- for operations with previews (line, rectangle, brush, …) -->
            <canvas
              class="preview"
              style="${t}"
              width="${this.canvasWidth}"
              height="${this.canvasHeight}"
            ></canvas>
            ${this.drawingContext.showGrid&&this.drawingContext.magnifierSize>=4?h`<paint-grid style="${i}"></paint-grid>`:``}
            ${this.renderSelectionFrame()}
            ${this.textEnd?h`<canvas
                  class="band"
                  style="${t}"
                  width="${this.canvasWidth}"
                  height="${this.canvasHeight}"
                ></canvas>`:``}
            ${this.renderToolCursor()} ${this.renderMagnifierFrame()}
            ${this.renderPictureOutline()}
            <paint-text-area
              .drawingContext="${this.drawingContext}"
            ></paint-text-area>
            ${this.renderPictureHandle(`right`)}
            <paint-handle disabled></paint-handle>
            ${this.renderPictureHandle(`bottom`)}
            ${this.renderPictureHandle(`corner`)}
          </div>
        </div>
        ${this.renderScrollBars()}
      </div>
    `}renderScrollBars(){let{horizontal:e,vertical:t}=this.scrollBars;return h`
      ${e?h`<paint-scroll-bar
            orientation="horizontal"
            ?frozen="${this.drawingContext.text.active}"
            aria-label="Scroll the picture horizontally"
            aria-controls="picture-area"
            @scroll-position="${this.onHorizontalScrollPosition}"
            @wheel="${this.onScrollBarWheel}"
          ></paint-scroll-bar>`:``}
      ${t?h`<paint-scroll-bar
            orientation="vertical"
            ?frozen="${this.drawingContext.text.active}"
            aria-label="Scroll the picture vertically"
            aria-controls="picture-area"
            @scroll-position="${this.onVerticalScrollPosition}"
            @wheel="${this.onScrollBarWheel}"
          ></paint-scroll-bar>`:``}
      ${e&&t?h`<div class="scroll-bar-corner"></div>`:``}
    `}onHorizontalScrollPosition(e){this.scrollContainer&&(this.scrollContainer.scrollLeft=e.detail*this.drawingContext.magnifierSize),this.syncScrollBars()}onVerticalScrollPosition(e){this.scrollContainer&&(this.scrollContainer.scrollTop=e.detail*this.drawingContext.magnifierSize),this.syncScrollBars()}onScrollBarWheel(e){let t=this.scrollContainer;if(!t||e.ctrlKey)return;let{deltaX:n,deltaY:r,deltaMode:i}=e,{clientHeight:a,clientWidth:o,scrollHeight:s,scrollWidth:c}=t,l={x:t.scrollLeft,y:t.scrollTop},u={x:xk(n,i,o),y:xk(r,i,a)},d={x:this.wheelRemainder.x+u.x,y:this.wheelRemainder.y+u.y};t.scrollBy({left:d.x,top:d.y});let{prevents:f,remainder:p}=Ck({asked:d.x,delta:u.x,moved:t.scrollLeft-l.x,position:l.x,maxPosition:c-o},{asked:d.y,delta:u.y,moved:t.scrollTop-l.y,position:l.y,maxPosition:s-a});this.wheelRemainder=p,f&&e.preventDefault()}layoutScrollBars(){if(!this.frame||!this.documentArea)return;let{horizontal:e,vertical:t}=function(e,t,n,r){let i=n>e,a=r>t-(i?16:0);return i=n>e-(a?16:0),a=r>t-(i?16:0),{horizontal:i,vertical:a}}(this.frame.clientWidth,this.frame.clientHeight,this.documentArea.offsetWidth,this.documentArea.offsetHeight);this.awaitsLayout=!1,e!==this.scrollBars.horizontal||t!==this.scrollBars.vertical?this.scrollBars={horizontal:e,vertical:t}:this.scrollToPendingPosition(!0),this.syncScrollBars()}onScroll(){let{selection:e,text:t}=this.drawingContext,n=!!(e??xg(t));(vh(this.drawingContext)||this.pictureDrag?.size||n)&&this.requestUpdate(),this.syncScrollBars()}syncScrollBars(){let e=this.scrollContainer;if(!e)return;let{magnifierSize:t}=this.drawingContext;hM(this.horizontalScrollBar,hk(e.scrollLeft,e.clientWidth,e.scrollWidth,t)),hM(this.verticalScrollBar,hk(e.scrollTop,e.clientHeight,e.scrollHeight,t))}renderSelectionFrame(){let{canvas:e,selection:t,magnifierSize:n,text:r}=this.drawingContext,i=t??xg(r);if(!e||!i||t?.moving||t?.hiddenWhileHeld)return h``;let{scrollLeft:a=0,scrollTop:o=0}=this.scrollContainer??{},{left:s,top:c,right:l,bottom:u,patternOffset:d,handles:f}=Sa(i,n,{x:Math.round(a),y:Math.round(o)});return h`
      <div class="selection-frame">
        <div class="area" style="${E(this.getFrameAreaSize())}">
          <div class="line" style="${E({left:`${s+3}px`,top:`${c+3}px`,width:`${l-s+1}px`,height:`${u-c+1}px`,"background-position":`${-d.x}px ${-d.y}px`})}"></div>
          ${f.map(({x:e,y:t})=>h`<div
                class="handle"
                style="${E({left:`${e-1+3}px`,top:`${t-1+3}px`})}"
              ></div>`)}
          ${this.renderSelectionOutline(3)}
        </div>
      </div>
    `}renderSelectionOutline(e){let{magnifierSize:t,selection:n}=this.drawingContext;return gM(function(e){let{outline:t,lostOutline:n,leftOutline:r}=e??{};return[r,t&&n,t].filter(e=>!!e)}(n).flatMap(e=>_h(e,t)),e)}renderPictureOutline(){let e=this.pictureDrag?.size;if(!e)return h``;let{magnifierSize:t}=this.drawingContext,{scrollLeft:n=0,scrollTop:r=0}=this.scrollContainer??{};return h`<div class="picture-outline">
      <div class="area" style="${E(this.getFrameAreaSize())}">
        ${gM(Tj(e,t),3,({x:e,y:t})=>({x:Ej(e,n),y:Ej(t,r)}))}
      </div>
    </div>`}getFrameAreaSize(){let{canvas:e,magnifierSize:t}=this.drawingContext,n=(e?.width??this.canvasWidth)*t,r=(e?.height??this.canvasHeight)*t;return{width:`max(${n+6}px, 100cqw)`,height:`max(${r+6}px, 100cqh)`}}renderPictureHandle(e){let t=e===`corner`?void 0:{right:`row`,bottom:`column`}[e],n=E({"--handle-cursor":gj[e],...t?this.getMiddleHandleStyle(t):{}});return h`<paint-handle
      data-handle="${e}"
      class="${t?`${t}-middle`:``}"
      style="${n}"
    ></paint-handle>`}getMiddleHandleStyle(e){let{canvas:t,magnifierSize:n}=this.drawingContext,r=(t?.width??this.canvasWidth)*n,i=(t?.height??this.canvasHeight)*n;return e===`row`?{"margin-top":`${_j(i)}px`}:{"margin-left":`${_j(r)}px`}}renderToolCursor(){if(!this.toolCursor)return h``;let{x:e,y:t,size:n}=this.toolCursor,{magnifierSize:r,blackAndWhite:i}=this.drawingContext,a=n*r,o=a<=2,s=E({transform:`translate(${e*r}px, ${t*r}px)`,width:`${a}px`,height:`${a}px`,"border-width":o?`0`:`1px`,...o?{"background-color":`black`}:uM(this.toolCursor,r,i)});return h`
      <div class="tool-cursor-anchor">
        <div class="tool-cursor-area" style="${E(this.getScreenSize())}">
          <div class="tool-cursor" style="${s}"></div>
        </div>
      </div>
    `}renderMagnifierFrame(){if(!this.magnifierFrame)return h``;let{x:e,y:t,width:n,height:r}=this.magnifierFrame,{magnifierSize:i}=this.drawingContext,a=E({left:`${e*i}px`,top:`${t*i}px`,width:`${n*i}px`,height:`${r*i}px`});return h`
      <div class="tool-cursor-anchor">
        <div class="tool-cursor-area" style="${E(this.getScreenSize())}">
          <div class="magnifier-frame" style="${a}"></div>
        </div>
      </div>
    `}updated(e){e.has(`drawingContext`)&&eh(this.drawingContext),this.updateCursor(),e.has(`scrollBars`)&&this.syncScrollBars(),this.scrollToPendingPosition(e.has(`scrollBars`)||!this.awaitsLayout),this.awaitsLayout&&this.updateComplete.then(()=>this.layoutScrollBars())}togglePageListeners(e){let t=e?document.addEventListener.bind(document):document.removeEventListener.bind(document);t(`pointermove`,this.pointerMoveListener),t(`pointerup`,this.pointerUpListener),t(`pointercancel`,this.pointerCancelListener),t(`visibilitychange`,this.deactivationListener),e?globalThis.addEventListener(`blur`,this.deactivationListener):globalThis.removeEventListener(`blur`,this.deactivationListener)}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.togglePageListeners(!0)}disconnectedCallback(){super.disconnectedCallback(),this.togglePageListeners(!1),this.stopTouchFrame(),this.touches=rM}firstUpdated(){if(!this.shadowRoot)throw Error(`Shadow root not present.`);this.addEventListener(`tool-cursor`,e=>{this.toolCursor=e.detail??void 0}),this.addEventListener(`magnifier-frame`,e=>{let t=e.detail;this.magnifierFrame=this.inCanvas&&t||void 0}),this.addEventListener(`scroll-picture`,e=>{this.pendingScroll=e.detail,this.requestUpdate()}),this.addEventListener(`selection-move`,()=>{this.drawingContext.selection?.outline?this.requestUpdate():eh(this.drawingContext)}),this.addEventListener(`selection-menu`,e=>this.openSelectionMenu(e.detail));let e=this.shadowRoot.querySelector(`canvas.main`),t=this.shadowRoot.querySelector(`canvas.preview`),n=e.getContext(`2d`,{desynchronized:!0}),r=t.getContext(`2d`,{desynchronized:!0});if(!n||!r)throw Error(`Canvas context not present.`);n.imageSmoothingEnabled=!1;for(let e of[n,r])nm(e,()=>this.drawingContext.blackAndWhite);this.drawingContext.canvas=e,this.drawingContext.context=n,this.drawingContext.previewCanvas=t,this.drawingContext.previewContext=r,this.drawingContext.element=this,pC(this.drawingContext),this.drawingContext.document.dirty=!1,k(this),this.togglePageListeners(!0),G(`*`,e=>{e.key===`Escape`&&C(this)?this.onEscape(e):e.key===`Enter`&&C(this)&&this.onEnter(e)});let i=new ResizeObserver(()=>{this.tool?.onWindowChange?.(this.drawingContext),this.layoutScrollBars(),this.dispatchEvent(new Event(ua,{bubbles:!0}))});this.frame&&this.documentArea&&(i.observe(this.frame),i.observe(this.documentArea)),this.dispatchEvent(new CustomEvent(`canvas-ready`,{bubbles:!0,composed:!0}))}throttledPointerMove(e){if(e===this.pressFromMove)this.pressFromMove=void 0;else if(!this.followTouchPan(e)&&!(this.pictureDrag&&e.pointerId!==this.pictureDrag.pointerId)){if(this.textBoxHeld&&!(e.buttons&1))this.setLastPointerPosition(e),this.endTextBoxDrag(d8(e));else if((this.pointerDown||this.pictureDrag)&&this.isOtherButtonPressed(e)&&(s6(),!this.tool?.keepsDragOnOtherButton?.()))this.cancel(`other-button`);else if(!this.endReleasedDrag(e)){if(this.pictureDrag)this.movePictureHandle(e);else{if(this.cancelled){if(d8(e)){this.setLastPointerPosition(e);return}this.endCancel()}this.followMove(e)}}}}followMove(e){if(u8(e))return;let t=Date.now();t-this.lastPointerEventTime<8||(this.lastPointerEventTime=t,this.onPointerMove(e))}endReleasedDrag(e){if(this.pictureDrag){let t=f8(e,!1);return t&&this.releasePictureHandle(e),t}let t=this.pointerDown&&f8(e,this.previewColor===`secondary`);return t&&this.onPointerUp(e),t}getToolEventArgs(e,t){let n=this.pointerDown?this.previewColor:`primary`,r=n===`primary`?`secondary`:`primary`,i={stroke:{key:n,value:this.drawingContext.colors[n]},fill:{key:r,value:this.drawingContext.colors[r]}};return[e,t,this.drawingContext,i]}onPointerDown(e){if(this.pressTouchPan(e))return;let t=!!this.textEnd&&this.textEnd.pointerId!==e.pointerId;if(this.pictureDrag||t||l8(e)){e.preventDefault();return}e.button===2&&s6();let n=this.isOnTextBoxFrame(e);if(n&&e.button!==0){e.preventDefault();return}n&&fb(wn(this))&&this.textArea?.releaseKeys(),this.textBoxHeld=n,this.textBoxPointer=n?e.pointerId:void 0;let r=this.drawingContext.text.active&&!n,{pointerId:i}=e,a=this.getCoordinates(e);if(this.textEnd=r?{pointerId:i,at:a}:void 0,this.textArea?.requestUpdate(),this.pointerDown=!0,this.pressPointer=e.pointerId,this.endCancel(),this.setLastPointerPosition(e),this.previewColor=e.button===2?`secondary`:`primary`,!n&&!r&&this.endText(),this.tool?.onPointerDown){let{x:t,y:n}=this.getCoordinates(e);this.tool.onPointerDown(...this.getToolEventArgs(t,n),this.getScreenPosition(e))}e.preventDefault()}endText(e=!1){!e&&this.textEnd&&(this.forgetTextEnd(),this.pointerDown=!1,this.tool?.onDragCancel?.(this.drawingContext,`escape`),this.updateCursor()),this.drawingContext.text.active=!1,cg(this.drawingContext);let t=this.textArea?.commitTextBox(e);return k(this),t}releaseTextEnd(e){let t=this.textEnd;if(!t)return!1;if(e.pointerId!==t.pointerId)return!0;this.setLastPointerPosition(e),this.forgetTextEnd();let n=this.endText(!0),{x:r,y:i}=this.getCoordinates(e),a=function(e,t,n){let r=pM(e,n);return t?{record:`step`,opensBox:!r}:{record:t===!1&&r?`change`:void 0,opensBox:!r}}(t,n,{x:r,y:i}),{history:o}=this.drawingContext;return a.record===`step`?hj(this.drawingContext):a.record===`change`&&o?.markChanged(),!a.opensBox&&(this.pointerDown=!1,this.tool?.onDragCancel?.(this.drawingContext,`escape`),this.dispatchCoordinates(r,i,this.getScreenPosition(e)),this.updateCursor(),!0)}dropTextEnd({pointerId:e}){this.textEnd?.pointerId===e&&this.endText()}showTextEndBand(e,t){let{canvas:n}=this.drawingContext;if(this.textArea?.drawPreview(),!this.band){this.updateComplete.then(()=>{this.band&&this.textEnd===e&&this.showTextEndBand(e,t)});return}let r=this.band.getContext(`2d`);if(!n||!r)return;A(r);let i=vg(t,n,ec(this.drawingContext));r.fillStyle=`white`;for(let{x:t,y:n}of og(e.at,i))r.fillRect(t,n,1,1)}forgetTextEnd(){this.textEnd=void 0,A(this.band?.getContext(`2d`)??null)}showKeptMark(){if(this.pointerDown||!this.tool?.keepsMarkInMenuMode?.())return;let e=this.lastPointerPosition;!e||!this.isOverShownPicture(e)?(A(this.drawingContext.previewContext),this.toolCursor=void 0):this.onPointerMove({...e,shiftKey:this.drawingContext.shiftKey})}isOverShownPicture(e){let t=this.scrollContainer,{canvas:n}=this.drawingContext;if(!t||!n)return!1;let{left:r,top:i}=t.getBoundingClientRect(),{x:a,y:o}=this.getCoordinates(e);return e.clientX>=r&&e.clientX<r+t.clientWidth&&e.clientY>=i&&e.clientY<i+t.clientHeight&&a>=0&&a<n.width&&o>=0&&o<n.height}onPointerMove(e){this.setLastPointerPosition(e);let{x:t,y:n}=this.getCoordinates(e);this.inCanvas&&!this.keepsPressPosition()&&this.dispatchCoordinates(t,n,this.getScreenPosition(e));let r=this.menuBarActive&&this.tool?.keepsMarkInMenuMode?.();this.tool?.onPointerHover&&!r&&this.tool.onPointerHover(...this.getToolEventArgs(t,n),this.getScreenPosition(e)),this.pointerDown&&this.tool?.onPointerMove&&this.tool.onPointerMove(...this.getToolEventArgs(t,n),this.getScreenPosition(e)),this.textEnd&&this.showTextEndBand(this.textEnd,{x:t,y:n}),this.updateCursor()}onPointerUp(e){if(this.releaseTouchPan(e))return;if(this.pictureDrag){e.pointerId===this.pictureDrag.pointerId&&this.releasePictureHandle(e);return}if(e.pointerId===this.textBoxPointer&&(this.textBoxPointer=void 0),!this.pointerDown){this.cancelled&&(this.setLastPointerPosition(e),this.endCancel());return}if(this.releaseTextEnd(e))return;this.setLastPointerPosition(e);let{x:t,y:n}=this.getCoordinates(e),r=this.keepsPressPosition(),i=this.tool?.onPointerUp?.(...this.getToolEventArgs(t,n),this.getScreenPosition(e));(!r||this.inCanvas)&&this.dispatchCoordinates(t,n,this.getScreenPosition(e)),this.textBoxHeld=!1,this.updateCursor(),i?this.drawingContext.history?.commit(this.tool?.getStepBox?.()):i!==!1&&this.drawingContext.history?.commitIfChanged(),this.pointerDown=!1,this.tool?.onPointerHover&&this.tool.onPointerHover(...this.getToolEventArgs(t,n),this.getScreenPosition(e))}cancel(e=`escape`,t=!1){if(this.textEnd&&(this.forgetTextEnd(),this.textArea?.discardTextBox()),this.pictureDrag){this.cancelPictureDrag(e);return}let{selection:n,text:r}=this.drawingContext,i=this.pointerDown;this.keptPressPosition=this.keepsPressPosition()&&this.touches.touches.length===0;let a=i&&!this.showsPosition()||this.keptPressPosition;if(this.pointerDown=!1,!i&&r.active?this.textArea?.discardTextBox():!i&&n?this.finishTool():i?pj(this.tool,this.drawingContext,e,t):(this.tool?.onCancel?.(this.drawingContext),this.tool?.onEscape?.(this.drawingContext,!!this.magnifierFrame)),i&&(this.cancelled=!0,this.toolCursor=void 0,this.updateCursor()),this.textBoxHeld?(this.textBoxHeld=!1,this.updateCursor()):this.dispatchEvent(new CustomEvent(`area`,{bubbles:!0,composed:!0})),this.lastPointerPosition&&!a){let{x:e,y:t}=this.getCoordinates(this.lastPointerPosition);this.dispatchCoordinates(e,t,this.getScreenPosition(this.lastPointerPosition))}}dispatchHeldPressCancel(){let e=this.lastPointerPosition;e&&this.dispatchEvent(new CustomEvent(`held-press-cancel`,{detail:{x:e.clientX,y:e.clientY},bubbles:!0,composed:!0}))}showsPosition(){let e=this.lastPointerPosition;if(!e)return!1;let{x:t,y:n}=this.getCoordinates(e);return!this.tool?.hidesPosition?.(t,n,this.drawingContext,this.getScreenPosition(e))}pressPictureHandle(e,t){this.endCancel(),this.drawingContext.text.active&&this.textArea?.releaseKeys(),this.pictureDrag={handle:e,pointerId:t.pointerId,press:{x:t.clientX,y:t.clientY},pressedInPicture:this.getScreenPosition(t)},this.previewColor=`primary`,this.setLastPointerPosition(t);try{t.target.setPointerCapture(t.pointerId)}catch{}this.updateCursor(),t.preventDefault()}movePictureHandle(e){this.setLastPointerPosition(e);let t=this.pictureDrag,n={x:e.clientX,y:e.clientY};t&&(t.size||function(e,t){return Math.floor(t.x)!==Math.floor(e.x)||Math.floor(t.y)!==Math.floor(e.y)}(t.press,n))&&this.showPictureSize(function(e,t,n){return{x:e.x+n.x-t.x,y:e.y+n.y-t.y}}(t.pressedInPicture,t.press,n))}releasePictureHandle(e){this.movePictureHandle(e);let t=this.pictureDrag?.size;this.pictureDrag=void 0,Cu(this);let{canvas:n}=this.drawingContext;t&&(t.width!==n?.width||t.height!==n.height)&&(Sj(this.drawingContext,t,this.hasUnfinishedShape()),el(t)),this.requestUpdate(),this.updateCursor()}hasUnfinishedShape(){let{previewCanvas:e,previewContext:t,tool:n}=this.drawingContext;if(!mM.has(n)||!e||!t)return!1;let{data:r}=t.getImageData(0,0,e.width,e.height);return r.some((e,t)=>t%4==3&&e>0)}cancelPictureDrag(e){if(e===`other-button`&&this.drawingContext.tool===o1){let e=this.hasUnfinishedShape();A(this.drawingContext.previewContext),e&&this.drawingContext.history?.keepLeftPixels()}this.cancelled=!0,this.discardPictureDrag()}discardPictureDrag(){this.pictureDrag=void 0,Cu(this),this.requestUpdate(),this.updateCursor()}onLostPointerCapture(e){e.pointerId===this.pictureDrag?.pointerId&&this.discardPictureDrag()}showPictureSize(e){let t=this.pictureDrag,{canvas:n,magnifierSize:r}=this.drawingContext;t&&n&&(!t.size&&!this.drawingContext.text.active&&(this.endText(),mM.has(this.drawingContext.tool)||(K(this.drawingContext),A(this.drawingContext.previewContext))),t.size=function(e,t,n,r){let i=Math.floor(n.x/r),a=Math.floor(n.y/r);return function(e,t){let n=vj(t.width,1,bc),r=vj(t.height,1,bc);if(n*r<=67108864)return{width:n,height:r};if(e===`corner`){let e=Math.sqrt(xc/(n*r));n=Math.max(1,Math.floor(n*e))}return e===`bottom`||e===`corner`?r=Math.min(r,Math.floor(xc/n)):n=Math.floor(xc/r),{width:n,height:r}}(e,{width:e===`bottom`?t.width:i,height:e===`right`?t.height:a})}(t.handle,{width:n.width,height:n.height},e,r),this.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0})),Su(t.size.width,t.size.height,this),this.requestUpdate())}pressTouchPan(e){let t=this.pointerDown||!!this.pictureDrag,n=t&&this.touches.touches.length===0;if(e.pointerType!==`touch`||n)return!1;let{clientX:r,clientY:i,isPrimary:a,pointerId:o}=e,{magnifierSize:s}=this.drawingContext,c={x:r,y:i},l=function(e,t,n,r,i){let a=r?rM:e;if(a.touches.some(e=>e.id===t))return{state:a,handled:a.spent};let o=[...a.touches,{id:t,point:n}];if(a.spent||o.length!==2)return{state:{...a,touches:o},handled:a.spent};let[s]=o,c=sM(s.point,n),l={startZoom:i,startDistance:c,zoom:i,changeDistance:c,asked:i},u=cM(s.point,n);return{state:{touches:o,pan:{ids:[s.id,t],anchor:u,pinch:l,moved:[]},spent:!0},handled:!0,cancel:!0}}(this.touches,o,c,a,s);if(this.touches=l.state,l.cancel&&this.textEnd)this.endText();else if(l.cancel&&t){let e=this.tool?.keepsDragOnOtherButton?.();this.cancel(e?`escape`:`other-button`,!0)}return l.handled&&e.preventDefault(),l.handled}followTouchPan(e){if(e.pointerType!==`touch`)return!1;let{clientX:t,clientY:n,pointerId:r}=e,i=function(e,t,n){if(!e.touches.some(e=>e.id===t))return{state:e,handled:!1};let r=e.touches.map(e=>e.id===t?{id:t,point:n}:e),i=e.pan?.ids.includes(t)?{...e.pan,moved:[...e.pan.moved.filter(e=>e!==t),t]}:e.pan;return{state:{...e,touches:r,pan:i},handled:e.spent}}(this.touches,r,{x:t,y:n});return this.touches=i.state,i.state.pan&&this.touchFrame===void 0&&(this.touchFrame=requestAnimationFrame(()=>this.moveTouchView())),i.handled}moveTouchView(){this.touchFrame=void 0;let e=iM(this.touches);this.showTouchFrame(e),e.again&&(this.touchFrame=requestAnimationFrame(()=>this.moveTouchView()))}showTouchFrame({state:e,scrollBy:t,zoom:n}){this.touches=e,t&&this.scrollViewBy(t),n&&this.zoomAt(n.zoom,n.midpoint)}scrollViewBy({x:e,y:t}){let{magnifierSize:n}=this.drawingContext;this.pendingScroll?this.pendingScroll={x:this.pendingScroll.x+e/n,y:this.pendingScroll.y+t/n}:this.scrollContainer?.scrollBy({left:e,top:t})}zoomAt(e,{x:t,y:n}){let{canvas:r,magnifierSize:i}=this.drawingContext,a=this.scrollContainer;if(!r||!a)return;let o=this.pendingScroll,s={x:a.scrollLeft,y:a.scrollTop},c=o?{x:o.x*i,y:o.y*i}:s,{left:l,top:u}=r.getBoundingClientRect(),d=function(e,t,n,r){let i=r/n-1;return{x:Math.round(e.x+t.x*i),y:Math.round(e.y+t.y*i)}}(c,{x:t-l-s.x+c.x,y:n-u-s.y+c.y},i,e);g_(this.drawingContext,{x:d.x/e,y:d.y/e}),h_(this.drawingContext,e),k(this)}flushTouchFrame({pointerId:e,type:t}){if(this.touches.pan?.ids.includes(e)){this.stopTouchFrame();let e=t===`pointercancel`;this.showTouchFrame(function(e,t){if(!e.pan?.moved.length)return{state:e};let n=iM(e);return n.zoom&&!t?{state:n.state,scrollBy:n.scrollBy,zoom:n.zoom}:{state:n.state,scrollBy:n.scrollBy}}(this.touches,e))}}stopTouchFrame(){this.touchFrame!==void 0&&(cancelAnimationFrame(this.touchFrame),this.touchFrame=void 0)}releaseTouchPan(e){if(e.pointerType!==`touch`)return!1;this.flushTouchFrame(e);let t=function(e,t){if(!e.touches.some(e=>e.id===t))return{state:e,handled:!1};let n=e.touches.filter(e=>e.id!==t),r=e.spent;if(n.length===0)return r?{state:rM,handled:r,done:!0}:{state:rM,handled:r};let i=e.pan?.ids.includes(t)?void 0:e.pan;return{state:{...e,touches:n,pan:i},handled:r}}(this.touches,e.pointerId);return this.touches=t.state,t.done&&this.endCancel(),t.handled}endCancel(){this.textBoxEnded=!1,this.keptPressPosition=!1,this.cancelled&&(this.cancelled=!1,this.updateCursor())}onEscape(e){if(e.composedPath().some(e=>e instanceof HTMLElement&&e.tagName.toLowerCase().startsWith(`paint-dialog`))||w(this))return;if(this.cancelled){this.discardEndedTextBox();return}if(this.pointerDown&&this.tool?.keepsDragOnEscape?.(e.shiftKey))return;let t=this.textBoxHeld,n=this.keepsPressPosition();this.cancel(),this.textBoxEnded||=t,n&&this.touches.touches.length===0&&this.dispatchHeldPressCancel()}discardEndedTextBox(){this.textBoxEnded&&this.textArea?.discardTextBox()}onEnter(e){this.textBoxHeld&&(e.preventDefault(),this.releaseTextBox())}isOtherButtonPressed({buttons:e}){return!!(e&(this.previewColor===`primary`?2:1))}setLastPointerPosition({clientX:e,clientY:t,shiftKey:n=!1,ctrlKey:r=!1,metaKey:i=!1}){r||=i,this.lastPointerPosition={clientX:e,clientY:t,shiftKey:n,ctrlKey:r},this.drawingContext.shiftKey=n,this.drawingContext.ctrlKey=r}keepsPressPosition(){return this.pointerDown&&!!this.tool?.keepsPressPosition?.()}dispatchCoordinates(e,t,n){if(this.textBoxHeld||this.isOverTextBox(e,t))return;let{canvas:r}=this.drawingContext,i=this.inCanvas&&!this.tool?.hidesPosition?.(e,t,this.drawingContext,n)&&r?{x:Math.max(0,Math.min(r.width,e)),y:Math.max(0,Math.min(r.height,t))}:void 0;this.dispatchEvent(new CustomEvent(`coordinate`,{detail:i,bubbles:!0,composed:!0}))}onPointerEnter(){this.inCanvas=!0,this.pointerPlace.move(!0),this.updateCursor()}updateCursor(){let{canvas:e,tool:t}=this.drawingContext,n;if(!e)return;if(this.pictureDrag)n=gj[this.pictureDrag.handle];else if(!this.cancelled&&this.lastPointerPosition&&this.tool?.getCursor){let{x:e,y:t}=this.getCoordinates(this.lastPointerPosition),r=this.getScreenPosition(this.lastPointerPosition);n=this.tool.getCursor(e,t,this.drawingContext,r)}let r={heldHandle:this.pictureDrag&&n,cancelled:this.cancelled,menuBarActive:this.menuBarActive,spotPointer:n,toolPointer:t.cursor};e.style.cursor=yj(r),this.textBoxHeld&&n?this.textArea?.style.setProperty(`--held-cursor`,n):this.textArea?.style.removeProperty(`--held-cursor`),this.scrollContainer&&(this.scrollContainer.style.cursor=bj(r)),e.parentElement&&e.parentElement.classList.toggle(`fixed-cursor`,!xj(r))}onMarginPointerDown(e){if(this.pressTouchPan(e))return;if(l8(e)){this.isInTextBoxField(e)||e.preventDefault();return}let t=this.getPictureHandle(e);this.isOnFrameInMargin(e)?this.onPointerDown(e):t&&e.button===0&&!this.pointerDown&&!this.pictureDrag&&this.pressPictureHandle(t,e)}onMarginContextMenu(e){(this.isOnFrameInMargin(e)||this.getPictureHandle(e))&&e.preventDefault()}getPictureHandle({target:e}){var t;return e instanceof HTMLElement&&((t=e.dataset.handle)===`right`||t===`bottom`||t===`corner`)?t:void 0}isOnFrameInMargin(e){let{canvas:t,magnifierSize:n,selection:r}=this.drawingContext;return!t||e.target===t?!1:r?!!wa(Sa(r,n),this.getScreenPosition(e)):this.isOnTextBoxFrame(e)}openSelectionMenu({point:e,onPress:t}){let{canvas:n,magnifierSize:r}=this.drawingContext;if(!n)return;t&&(this.pointerDown=!1);let{left:i,top:a}=n.getBoundingClientRect();this.dispatchEvent(new CustomEvent(`open-context-menu`,{detail:{x:i+e.x*r,y:a+e.y*r},bubbles:!0,composed:!0}))}onPointerLeave(e){this.inCanvas=!1,this.pointerPlace.move(!1),this.menuBarActive&&this.tool?.keepsMarkInMenuMode?.()||(this.toolCursor=void 0),this.magnifierFrame=void 0;let t=e&&this.isOverTextBox(...this.getTextBoxPixel(e)),n=this.keepsPressPosition()||this.cancelled&&this.keptPressPosition;!t&&!n&&this.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0}))}releaseTextBox(){this.textBoxHeld&&(this.endTextBoxDrag(!0),this.textBoxEnded=!0)}onTextBoxPointerCancel({pointerId:e}){e===this.textBoxPointer&&(this.textBoxPointer=void 0,this.endTextBoxDrag(!1),this.endCancel())}endTextBoxDrag(e){let t=this.lastPointerPosition;if(!this.textBoxHeld||!t)return;let{x:n,y:r}=this.getCoordinates(t);this.tool?.onPointerUp?.(...this.getToolEventArgs(n,r),this.getScreenPosition(t)),this.pointerDown=!1,this.textBoxHeld=!1,this.cancelled=e,this.updateCursor()}isInTextBoxField(e){return!!this.textArea&&e.composedPath().includes(this.textArea)}isOnTextBoxFrame(e){let{magnifierSize:t,text:n}=this.drawingContext,r=xg(n);return!!r&&!!Tg(r,t,this.getScreenPosition(e))}isOverTextBox(e,t){let{magnifierSize:n,text:r}=this.drawingContext,i=xg(r);if(!i)return!1;let a=e>=i.x&&e<i.x+i.width&&t>=i.y&&t<i.y+i.height,o={x:e*n,y:t*n};return a||!!Tg(i,n,o)}getTextBoxPixel(e){let{x:t,y:n}=this.getCoordinates(e);return[t,n]}getScreenPosition({clientX:e,clientY:t}){if(!this.drawingContext.canvas)throw Error(`Canvas not initialized yet.`);let{left:n,top:r}=this.drawingContext.canvas.getBoundingClientRect();return{x:e-n,y:t-r}}getCoordinates({clientX:e,clientY:t}){if(!this.drawingContext.canvas)throw Error(`Canvas not initialized yet.`);let{left:n,top:r}=this.drawingContext.canvas.getBoundingClientRect();return{x:Math.floor((e-n)/this.drawingContext.magnifierSize),y:Math.floor((t-r)/this.drawingContext.magnifierSize)}}};N([y()],X.prototype,`drawingContext`,void 0),N([y({attribute:!1})],X.prototype,`inCanvas`,void 0),N([y({attribute:!1})],X.prototype,`menuBarActive`,void 0),N([y({attribute:!1})],X.prototype,`tool`,void 0),N([y({attribute:!1})],X.prototype,`canvasWidth`,void 0),N([y({attribute:!1})],X.prototype,`canvasHeight`,void 0),N([b()],X.prototype,`textEnd`,void 0),N([x(`paint-text-area`)],X.prototype,`textArea`,void 0),N([x(`canvas.band`)],X.prototype,`band`,void 0),N([b()],X.prototype,`toolCursor`,void 0),N([b()],X.prototype,`magnifierFrame`,void 0),N([b()],X.prototype,`scrollBars`,void 0),N([x(`div.frame`)],X.prototype,`frame`,void 0),N([x(`div.scroll-container`)],X.prototype,`scrollContainer`,void 0),N([x(`div.document`)],X.prototype,`documentArea`,void 0),N([x(`paint-scroll-bar[orientation="horizontal"]`)],X.prototype,`horizontalScrollBar`,void 0),N([x(`paint-scroll-bar[orientation="vertical"]`)],X.prototype,`verticalScrollBar`,void 0),X=N([v(`paint-canvas`)],X);function hM(e,{position:t,visible:n,content:r}){e&&(e.position=t,e.visible=n,e.content=r)}function gM(e,t,n=({x:e,y:t})=>({x:eM(e),y:eM(t)})){return h`${e.map(e=>h`<div
        class="outline-stroke"
        style="${E(_M(e,t,n(e)))}"
      ></div>`)}`}function _M({x:e,y:t,width:n,height:r},i,a){return{left:`${e+i}px`,top:`${t+i}px`,width:`${n}px`,height:`${r}px`,"background-position":`${-a.x}px ${-a.y}px`}}var vM=class extends _{constructor(...e){super(...e),this.drawingContext=M}static get styles(){return o`
      :host {
        display: grid;
        box-sizing: border-box;
        width: 256px;
        height: 33px;
        grid-template-columns: 15px repeat(15, 16px);
        grid-template-rows: 16px 16px;
      }

      paint-color-switcher {
        grid-column: 1 / span 2;
        grid-row: 1 / span 2;
      }
    `}render(){return h`
      <paint-color-switcher
        primaryColor="${this.drawingContext.colors.primary}"
        secondaryColor="${this.drawingContext.colors.secondary}"
        ?blackAndWhite="${this.drawingContext.blackAndWhite}"
        @pointerdown="${e=>this.swapColors(e)}"
      >
      </paint-color-switcher>
      ${this.drawingContext.palette.map((e,t)=>h` <paint-color-picker
            .index="${t}"
            .drawingContext="${this.drawingContext}"
          >
          </paint-color-picker>`)}
    `}swapColors({pointerType:e}){if([`pen`,`touch`].includes(e)){let{primary:e,secondary:t}=this.drawingContext.colors;this.drawingContext.colors.primary=t,Sm(this.drawingContext,e),k(this)}}};N([y()],vM.prototype,`drawingContext`,void 0),vM=N([v(`paint-color-box`)],vM);function yM(e,t,n){let r=mu(e);if(!r)return;let{path:i,size:a}=function(e,t,n){let r=t-1,i=``;for(let a=n;a<t;a++)for(let o=n;o<t;o++)(o===0||a===0||o===r||a===r||su(e,o,a))&&(i+=`M${o-n} ${a-n}h1v1h-1z`);return{path:i,size:t-n}}(ou(r),t,n);return h`<svg
    width="${a}"
    height="${a}"
    viewBox="0 0 ${a} ${a}"
    shape-rendering="crispEdges"
    style="position: absolute; left: 0; top: 0; display: block"
  >
    <rect width="${a}" height="${a}" fill="#fff" />
    <path d="${i}" fill="#000" />
  </svg>`}var bM=13,xM=class extends _{constructor(){super(),this.drawingContext=M,this.index=0,this.addEventListener(`click`,e=>{mb(e)||this.dispatchColorEvent(`primary`)}),this.addEventListener(`contextmenu`,e=>{mb(e)||this.dispatchColorEvent(`secondary`),e.preventDefault()}),this.addEventListener(`dblclick`,()=>{ST(this.drawingContext,`left`,this.index)}),this.addEventListener(`mousedown`,e=>{e.button===2&&e.detail===2&&(s6(),ST(this.drawingContext,`right`,this.index))})}get color(){return this.drawingContext.palette[this.index]}static get styles(){return o`
      :host {
        position: relative;
        border: 1px solid var(--button-light);
        border-top-color: var(--button-dark);
        border-left-color: var(--button-dark);
      }

      div.frame {
        box-sizing: border-box;
        border: 1px solid var(--button-face);
        border-top-color: var(--button-darker);
        border-left-color: var(--button-darker);
        height: 100%;
        position: relative;
        overflow: hidden;
      }
    `}dispatchColorEvent(e){e===`secondary`?Sm(this.drawingContext,this.color):(this.drawingContext.selectedPaletteIndex=this.index,this.drawingContext.colors.primary=this.color),k(this)}render(){let e=this.drawingContext.blackAndWhite?yM(this.color,bM,1):void 0;return h`<div
      class="frame"
      style="${E({"background-color":this.color})}"
    >
      ${e}
    </div>`}};N([y()],xM.prototype,`drawingContext`,void 0),N([y({type:Number})],xM.prototype,`index`,void 0),xM=N([v(`paint-color-picker`)],xM);var SM=11,CM=class extends _{constructor(...e){super(...e),this.primaryColor=``,this.secondaryColor=``,this.blackAndWhite=!1}static get styles(){return o`
      :host {
        border: 1px solid var(--button-light);
        border-top-color: var(--button-dark);
        border-left-color: var(--button-dark);
        background: var(--selected-background);
        image-rendering: pixelated;
      }

      div.frame {
        box-sizing: border-box;
        border: 1px solid var(--button-face);
        border-top-color: var(--button-darker);
        border-left-color: var(--button-darker);
        height: 100%;
        padding: 3px 2px;
        position: relative;
      }

      div.color {
        box-sizing: border-box;
        width: 15px;
        height: 15px;
        border: 1px solid var(--button-dark);
        border-top-color: var(--button-light);
        border-left-color: var(--button-light);
        position: absolute;
        z-index: 2;
      }

      div.color.secondary {
        z-index: 1;
        left: 9px;
        top: 10px;
      }

      div.color > div {
        box-sizing: border-box;
        border: 1px solid var(--button-face);
        height: 100%;
        position: relative;
        overflow: hidden;
      }
    `}render(){return h`
      <div class="frame">
        <div class="color primary">
          <div
            style="${E({"background-color":this.primaryColor})}"
          >
            ${this.renderPattern(this.primaryColor)}
          </div>
        </div>
        <div class="color secondary">
          <div
            style="${E({"background-color":this.secondaryColor})}"
          >
            ${this.renderPattern(this.secondaryColor)}
          </div>
        </div>
      </div>
    `}renderPattern(e){return this.blackAndWhite?yM(e,SM,0):void 0}};N([y()],CM.prototype,`primaryColor`,void 0),N([y()],CM.prototype,`secondaryColor`,void 0),N([y({type:Boolean})],CM.prototype,`blackAndWhite`,void 0),CM=N([v(`paint-color-switcher`)],CM);var wM=class extends _{constructor(...e){super(...e),this.entries=[],this.value=``,this.editable=!1,this.symbol=!1,this.rowHeight=13,this.open=!1,this.highlighted=-1,this.first=0,this.keyed=!1,this.documentPointerDown=e=>{e!==this.keptPress&&!e.composedPath().includes(this)&&this.closeList()}}keepListFor(e){this.keptPress=e}static get styles(){return o`
      /*
       * The edges are shadows, so that the lower and the right edge cover
       * the corners they share with the upper and the left one. Measured in
       * Windows 95 Paint at True Color: the inner line below and right is
       * the light edge colour.
       */
      :host {
        position: relative;
        display: block;
        box-sizing: border-box;
        padding: 2px;
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-dark),
          inset -2px -2px var(--button-face-light),
          inset 2px 2px var(--button-darker);
        color: black;
        line-height: 13px;
      }

      .inner {
        height: 100%;
        background-color: white;
        display: flex;
      }

      .field {
        flex: 1;
        min-width: 0;
        box-sizing: border-box;
        margin: 0;
        border: 0;
        outline: 0;
        padding: 0;
        font: inherit;
        color: inherit;
        background-color: transparent;
        white-space: nowrap;
        overflow: hidden;
      }

      input.field {
        padding: 1px 0 0 2px;
      }

      input.field::selection {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      div.field {
        position: relative;
        padding: 1px;
      }

      div.field .text {
        display: flex;
        align-items: center;
        box-sizing: border-box;
        height: 14px;
        border: 1px solid transparent;
        padding-left: 1px;
      }

      /*
       * Measured in Windows 95 Paint: the field with the focus is navy with a
       * dotted frame whose pixels are black and inverted navy in turn,
       * inverted where the column and the row in the window add up to an
       * even number; while its list is open it is plain. At True Color
       * inverted navy is rgb(255 255 127); 256 colours showed yellow. The
       * highlighted entry of the font list has the same frame.
       */
      :host(:not([open])) div.field:focus .text,
      :host(:not([editable])) .entry.highlighted {
        border: 1px solid transparent;
        background:
          linear-gradient(var(--highlight), var(--highlight)) padding-box,
          conic-gradient(
              black 25%,
              rgb(255 255 127) 0 50%,
              black 0 75%,
              rgb(255 255 127) 0
            )
            0 0 / 2px 2px border-box;
        color: var(--highlight-text);
      }

      svg {
        shape-rendering: crispEdges;
      }

      svg.symbol {
        flex: none;
        width: 12px;
        height: 12px;
        margin-right: 6px;
      }

      div.field svg.symbol {
        margin-left: 2px;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the outer line above and
       * left is the light edge colour, as on the arrows of the scroll bars.
       */
      .arrow {
        flex: none;
        width: 16px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-light);
        background-color: var(--button-face);
      }

      .arrow svg {
        display: block;
        width: 7px;
        height: 4px;
        margin: 6px 0 0 4px;
      }

      .arrow path {
        fill: var(--button-text);
      }

      .list {
        position: absolute;
        left: 0;
        right: 0;
        top: 100%;
        z-index: 1;
        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        background-color: white;
        display: flex;
      }

      .entries {
        flex: 1;
        min-width: 0;
      }

      /* Measured in Windows 95 Paint: a symbol lies 4 pixels into its entry. */
      .entry {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        border: 1px solid transparent;
        padding-left: 3px;
        white-space: nowrap;
        overflow: hidden;
      }

      .entry.highlighted {
        border-color: var(--highlight);
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      /* Measured in Windows 95 Paint: a size lies 6 pixels into its entry. */
      :host([editable]) .entry {
        padding-left: 5px;
      }

      paint-scroll-bar {
        flex: none;
        width: 16px;
      }
    `}disconnectedCallback(){super.disconnectedCallback(),this.stopHearingPresses?.(),this.stopHearingPresses=void 0}focus(){let{field:e}=this;e?.focus({preventScroll:!0}),e instanceof HTMLInputElement&&e.select()}get keepsAltLetters(){let e=this.field;return e instanceof HTMLInputElement&&e.value===``&&this.value!==``}takeText(){let e=this.field;if(e instanceof HTMLInputElement&&e.value!==this.value)return e.value}reset(){let e=this.field;e instanceof HTMLInputElement&&(e.value=this.value)}willUpdate(e){super.willUpdate(e);let t=e.get(`entries`);if(!t||!this.open)return;let n=e=>e<0?e:this.entries.indexOf(t[e]);this.highlighted=n(this.highlighted);let r=Math.max(0,n(this.first));this.first=tD(Math.max(0,this.highlighted),r,this.entries.length)}updated(e){super.updated(e);let t=this.field;e.has(`value`)&&t instanceof HTMLInputElement&&t.value!==this.value&&(t.value=this.value)}render(){return h`<div class="inner">
        ${this.editable?h`<input
                class="field"
                .value="${this.value}"
                @keydown="${this.onKeyDown}"
                @blur="${this.onInputBlur}"
              />`:h`<div
                class="field"
                tabindex="0"
                @pointerdown="${this.onPress}"
                @keydown="${this.onKeyDown}"
              >
                <div class="text">${this.renderSymbol()}${this.value}</div>
              </div>`}
        <div class="arrow" @pointerdown="${this.onPress}">
          <svg viewBox="0 0 7 4">
            <path d="M0,0h7v1H6v1H5v1H4v1H3V3H2V2H1V1H0z" />
          </svg>
        </div>
      </div>
      ${this.open?this.renderList():``}`}renderSymbol(){return this.symbol?h`<svg class="symbol" viewBox="0 0 12 12">
      <path
        fill="#808080"
        d="M0,0h8v1H0zM0,1h2v1H0zM3,1h2v1H3zM6,1h2v1H6zM0,2h1v2H0zM3,2h2v1H3zM7,2h1v1H7zM3,3h1v4H3zM3,7h2v1H3zM1,8h6v1H1z"
      />
      <path
        fill="#000"
        d="M4,3h8v1H4zM4,4h2v1H4zM7,4h2v1H7zM10,4h2v1H10zM4,5h1v2H4zM7,5h3v2H7zM11,5h1v2H11zM7,7h2v4H7zM5,11h6v1H5z"
      />
    </svg>`:h``}renderList(){let e=this.entries.slice(this.first,this.first+5),t=`${this.rowHeight}px`;return h`<div
      class="list"
      style="${E({height:`${5*this.rowHeight+2}px`})}"
      @pointerdown="${this.keepFocus}"
    >
      <div class="entries">
        ${e.map((e,n)=>h`<div
              class="entry ${this.first+n===this.highlighted?`highlighted`:``}"
              style="${E({height:t})}"
              @pointermove="${()=>this.highlighted=this.first+n}"
              @click="${()=>this.choose(this.first+n)}"
            >
              ${this.renderSymbol()}${e}
            </div>`)}
      </div>
      ${this.entries.length>5?h`<paint-scroll-bar
              .position="${this.first}"
              .visible="${5}"
              .content="${this.entries.length}"
              @scroll-position="${e=>this.first=e.detail}"
            ></paint-scroll-bar>`:``}
    </div>`}keepFocus(e){e.preventDefault(),this.focus()}onPress(e){if(e.button!==0)e.preventDefault();else if(this.keepFocus(e),this.open){let e=this.field;e instanceof HTMLInputElement&&!this.keyed&&(e.value=``),this.closeList()}else this.openList()}openList(){let e=this.entries.indexOf(this.value);this.highlighted=this.editable?-1:e,this.keyed=!1;let t=this.field;t instanceof HTMLInputElement&&t.select(),this.first=tD(Math.max(0,e),Math.max(0,e),this.entries.length),this.open=!0,this.stopHearingPresses?.(),this.stopHearingPresses=g1(this,`pointerdown`,this.documentPointerDown,document)}closeList(){this.open=!1,this.stopHearingPresses?.(),this.stopHearingPresses=void 0}highlight(e){e===this.highlighted||e<0||(this.highlighted=e,this.keyed=!0,this.first=tD(e,this.first,this.entries.length),this.showEntry(e),this.editable||this.tell(`entry-highlight`,this.entries[e]))}choose(e){this.closeList(),e>=0&&(this.showEntry(e),this.tell(`entry-choose`,this.entries[e]))}showEntry(e){let t=this.field;t instanceof HTMLInputElement&&(t.value=this.entries[e],t.select())}tell(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}onKeyDown(e){if(this.toggleByAltArrow(e)||e.altKey||e.ctrlKey||e.metaKey)return;if(!this.open){this.onClosedKey(e);return}let{key:t}=e;if(t===`Escape`||t===`Tab`)this.closeList();else{if(t===`Enter`)this.editable?this.takeShownText():this.choose(this.highlighted);else{let e=this.getEntryAfter(t);if(e===void 0)return;this.highlight(e)}e.preventDefault(),e.stopPropagation()}}takeShownText(){this.closeList();let e=this.takeText();e!==void 0&&this.tell(`field-commit`,e)}toggleByAltArrow(e){let{key:t,altKey:n,ctrlKey:r,metaKey:i}=e,a=t===`ArrowDown`||t===`ArrowUp`;return!this.editable||!n||r||i||!a?!1:(this.open?this.closeList():this.openList(),e.preventDefault(),e.stopPropagation(),!0)}onClosedKey(e){if(this.editable)return;this.highlighted=this.entries.indexOf(this.value);let t=this.getEntryAfter(e.key);t!==void 0&&(this.highlight(t),e.preventDefault())}getEntryAfter(e){let{editable:t,entries:n,field:r,highlighted:i}=this;if(t&&(e===`Home`||e===`End`))return;let a=i<0&&r instanceof HTMLInputElement?n.indexOf(r.value):i,o=e.length===1&&!t;return function(e,t,n){let r={ArrowDown:t+1,ArrowUp:t-1,PageDown:Math.max(t,0)+4,PageUp:t-4,Home:0,End:n-1};if(e in r&&n!==0)return Math.min(Math.max(r[e],0),n-1)}(e,a,n.length)??(o?eD(n,a,e):void 0)}onInputBlur(){if(this.closeList(),!this.isConnected||!document.hasFocus())return;let e=this.takeText();e!==void 0&&this.tell(`field-commit`,e)}};N([y({attribute:!1})],wM.prototype,`entries`,void 0),N([y()],wM.prototype,`value`,void 0),N([y({type:Boolean,reflect:!0})],wM.prototype,`editable`,void 0),N([y({type:Boolean,reflect:!0})],wM.prototype,`symbol`,void 0),N([y({type:Number})],wM.prototype,`rowHeight`,void 0),N([y({type:Boolean,reflect:!0})],wM.prototype,`open`,void 0),N([b()],wM.prototype,`highlighted`,void 0),N([b()],wM.prototype,`first`,void 0),N([x(`.field`)],wM.prototype,`field`,void 0),wM=N([v(`paint-combo-box`)],wM);var TM=class extends _{static get styles(){return o`
      :host {
        position: relative;
        pointer-events: none;
        background-image:
          conic-gradient(
            from 0deg at 1px 1px,
            rgb(192 192 192) 0deg 90deg,
            transparent 90deg 270deg,
            rgb(128 128 128) 270deg 360deg
          ),
          conic-gradient(
            from 0deg at 1px 1px,
            transparent 0deg 180deg,
            rgb(192 192 192) 180deg 270deg,
            rgb(128 128 128) 270deg 360deg
          );
        background-size:
          2px var(--grid-size),
          var(--grid-size) 2px;
      }
    `}render(){return h``}};TM=N([v(`paint-grid`)],TM);var EM=class extends _{static get styles(){return o`
      :host {
        display: inline-block;
        box-sizing: border-box;
        width: 3px;
        height: 3px;
        border-top: 1px solid var(--highlight);
        border-left: 1px solid var(--highlight);
        background-color: var(--highlight);
      }

      :host([disabled]) {
        background-color: var(--highlight-text);
      }
    `}render(){return h``}};EM=N([v(`paint-handle`)],EM);var eN=class extends _{constructor(...e){super(...e),this.corners=`none`}static get styles(){return o`
      :host {
        --paint-inset-dark-length: calc(100% - 1px);
        --paint-inset-light-length: calc(100% - 1px);

        box-sizing: border-box;
        border: 1px solid transparent;
        background:
          linear-gradient(var(--button-dark), var(--button-dark)) left top /
            var(--paint-inset-dark-length) 1px no-repeat border-box,
          linear-gradient(var(--button-dark), var(--button-dark)) left top / 1px
            var(--paint-inset-dark-length) no-repeat border-box,
          linear-gradient(var(--button-light), var(--button-light)) right
            bottom / var(--paint-inset-light-length) 1px no-repeat border-box,
          linear-gradient(var(--button-light), var(--button-light)) right
            bottom / 1px var(--paint-inset-light-length) no-repeat border-box;
      }

      :host([corners='light']) {
        --paint-inset-light-length: 100%;
      }

      :host([corners='dark']) {
        --paint-inset-dark-length: 100%;
      }
    `}render(){return h`<slot></slot>`}};N([y({reflect:!0})],eN.prototype,`corners`,void 0),eN=N([v(`paint-inset-container`)],eN);var tN,Z=tN=class extends _{static get styles(){return o`
      /*
       * Measured in Windows 95 Paint at True Color: the frame's outer line is
       * the light edge colour above and left and black below and right.
       */
      :host {
        position: absolute;
        top: 100%;
        left: 0;
        z-index: var(--z-index-menu);
        display: inline-block;
        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        border-top: 1px solid var(--button-face-light);
        border-left: 1px solid var(--button-face-light);
        background-color: var(--button-face);
        color: var(--button-text);
      }

      /*
       * Measured in Windows 95 Paint, on View > Zoom: the sub menu's frame
       * begins 5 columns left of the menu's last column and 3 rows above its
       * entry, so that its first entry is level with it.
       */
      :host(.submenu) {
        top: -3px;
        left: calc(100% - 3px);
      }

      div.frame {
        border: 1px solid var(--canvas);
        border-top: 1px solid var(--button-light);
        border-left: 1px solid var(--button-light);
        display: grid;
        grid-template-columns: 22px auto auto 19px;
        padding: 1px;
        white-space: nowrap;
      }

      div.frame:focus {
        outline: none;
      }

      /*
       * Measured in Windows 95 Paint, in the menu of a selection: a separator
       * is 9 pixels high, its dark and its light line in the fourth and the
       * fifth row.
       */
      paint-ruler {
        grid-column: 1 / span 4;
        margin: 3px 0 4px;
      }

      .menu-entry {
        display: contents;
      }

      /*
       * Measured in Windows 95 Paint, in the menu of a selection: an entry is
       * 17 pixels high and its capitals end in its twelfth row. The text's
       * line lies 2 pixels below the entry's top; a font whose line is higher
       * than 13 pixels makes the entry higher (the app's own).
       */
      .menu-entry span {
        box-sizing: border-box;
        min-height: 17px;
        padding: 2px 0;
        position: relative;
      }

      .menu-entry span .mnemonic {
        text-decoration: underline;
      }

      /*
       * Measured in Windows 95 Paint, in View: the check mark, 7 by 7 pixels,
       * lies in the entry's rows 5 to 11 and the menu's columns 9 to 15; the
       * arrow of an entry with a sub menu, 4 by 7 pixels, in the entry's rows
       * 4 to 10, its last column 9 columns left of the menu's last one.
       */
      .menu-entry .selection svg {
        height: 9px;
        width: 9px;
        margin-left: 5px;
        position: relative;
        top: 1px;
      }

      .menu-entry .opener svg {
        height: 7px;
        width: 4px;
        margin-left: 9px;
        position: relative;
        top: -1px;
      }

      .menu-entry span.shortcut {
        padding-left: 9px;
      }

      .menu-entry span {
        fill: var(--button-text);
      }

      .menu-entry.default span {
        font-weight: bold;
      }

      .menu-entry.highlighted span {
        background-color: var(--highlight);
        color: var(--highlight-text);
        fill: var(--highlight-text);
      }

      .menu-entry.disabled.highlighted span {
        color: var(--highlight-disabled-text);
        fill: var(--highlight-disabled-text);
        text-shadow: none;
      }

      .menu-entry.disabled.highlighted svg .shadow {
        fill: transparent;
      }

      .menu-entry.disabled span {
        color: var(--disabled-text);
        fill: var(--disabled-text);
        text-shadow: 1px 1px 0 var(--disabled-text-backdrop);
      }

      .disabled svg .shadow {
        fill: var(--disabled-text-backdrop);
      }
    `}constructor(){super(),this.entries=[],this.drawingContext=M,this.hideShortcuts=!1,this.highlighted=-1,this.controlled=!1,this.level=0,this.fitsPage=!1,this.marginLeft=0,this.byPointer=!1,this.openSubmenu=-1,this.subHighlighted=-1,this.leftClickStopsRightChoice=!1,this.rightReleaseChooses=!0,this.rightPressListener=e=>{_8(e)&&(this.rightReleaseChooses=!0)},this.addEventListener(`click`,e=>e.stopPropagation()),this.addEventListener(`action-executed`,()=>this.highlighted=-1),this.addEventListener(`pointerenter`,e=>this.enterWindow(e)),this.addEventListener(`pointermove`,e=>this.followButtons(e))}connectedCallback(){super.connectedCallback(),window.addEventListener(`pointerdown`,this.rightPressListener,!0),window.addEventListener(`pointermove`,this.rightPressListener,!0)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`pointerdown`,this.rightPressListener,!0),window.removeEventListener(`pointermove`,this.rightPressListener,!0)}followButtons(e){this.leftClickStopsRightChoice&&g8(e)&&(this.rightReleaseChooses=!1)}chooseAtRightRelease(e){this.rightReleaseChooses&&this.execute(e)}updated(e){super.updated(e),this.fitsPage&&this.keepOnPage()}keepOnPage(){this.setMarginLeft(0),this.style.marginTop=``;let{left:e,top:t,width:n,height:r}=this.getBoundingClientRect(),i=Number.parseFloat(getComputedStyle(this).width),a=this.parentElement?.getBoundingClientRect(),o=this.level===1?this.getRootNode().host:void 0,s=document.documentElement,c=Sn(n,i),l=function(e){let t=t=>t/e.scale,n=t(e.left),r=t(e.top),i=t(e.width),a=t(e.height),o=t(e.pageWidth),s=t(e.pageHeight);if(e.menuLeft!==void 0){let c=e.entry&&{top:t(e.entry.top),bottom:t(e.entry.bottom)};return{x:function(e,t,n,r){if(e+t<=r)return e;let i=n+3-t;return i>=0?i:Math.max(0,r-t)}(n,i,t(e.menuLeft),o)-n,y:c?function(e,t,n){let r=e.top-3;if(r+t<=n)return r;let i=e.bottom+3-t;return i>=0?i:Math.max(0,n-t)}(c,a,s)-r:0}}let c=e.title&&{left:t(e.title.left),right:t(e.title.right),top:t(e.title.top),bottom:t(e.title.bottom)},l=c?c.bottom+a<=s?{top:c.bottom,covers:!1}:c.top-a>=0?{top:c.top-a,covers:!1}:{top:Math.max(0,s-a),covers:!0}:{top:r,covers:!1};return{x:(c&&l.covers&&e.byPointer?c.right+i<=o?c.right:Math.max(0,c.left-i):Math.max(0,Math.min(n,o-i)))-n,y:l.top-r}}({left:e,top:t,width:n,height:r,...o?{menuLeft:o.getBoundingClientRect().left,entry:a}:{title:a,byPointer:this.byPointer},pageWidth:s.clientWidth,pageHeight:s.clientHeight,scale:c});this.setMarginLeft(l.x),l.y!==0&&(this.style.marginTop=`${l.y}px`);let u=this.getBoundingClientRect();Math.sign(u.left-e)!==Math.sign(l.x)&&this.setMarginLeft(0),Math.sign(u.top-t)!==Math.sign(l.y)&&(this.style.marginTop=``),this.level&&this.alignToPixels(c)}setMarginLeft(e){this.marginLeft=e,this.style.marginLeft=e===0?``:`${e}px`}alignToPixels(e){let t=this.getRootNode().host,{left:n,width:r}=this.getBoundingClientRect(),i=function(e,t,n,r){if(!Number.isInteger(n))return 0;let i=e+t,[a,o]=r?[i,e]:[e,i],s=e=>Math.round(e*n),c=s(a)/n-a;return s(o+c)===s(o)?c:0}(n,r,window.devicePixelRatio||1,n<t.getBoundingClientRect().left);i!==0&&this.setMarginLeft(this.marginLeft+i/e)}render(){return h` <div
      class="frame"
      @pointermove="${e=>this.onFramePointerMove(e)}"
      @pointerleave="${e=>this.leaveSeparator(e)}"
      role="menu"
      tabindex="-1"
      aria-label="${this.label??g}"
      aria-activedescendant="${this.isEntry(this.highlighted)?`entry-${this.highlighted}`:g}"
    >
      ${this.entries.map((e,t)=>this.getMenuEntry(e,t))}
    </div>`}getMenuEntry(e,t){if(`separator`in e)return h` <paint-ruler role="separator"></paint-ruler>`;let n=!!e.instance?.isChecked;return h`
      <div
        id="entry-${t}"
        class="${this.getEntryClass(e,t)}"
        role="${n?`menuitemcheckbox`:`menuitem`}"
        aria-checked="${n?this.isChecked(e):g}"
        aria-disabled="${this.isDisabled(e)}"
        aria-haspopup="${e.entries?`menu`:g}"
        aria-expanded="${e.entries?t===this.openSubmenu:g}"
        aria-label="${e.entries?e.caption:g}"
        @click="${n=>this.onClick(n,e,t)}"
        @pointerup="${n=>this.onPointerUp(n,e,t)}"
        @pointerenter="${e=>this.highlightUnderPointer(e,t)}"
        @pointermove="${n=>this.onPointerMove(n,e,t)}"
        @pointerdown="${e=>this.highlightUnderPointer(e,t)}"
        @pointerleave="${e=>this.onPointerLeave(e)}"
      >
        <span class="selection">
          ${this.isChecked(e)?h` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9">
                <path
                  class="shadow"
                  fill="transparent"
                  d="M4,7v2h1V8h1V7h1V6h1V5h1V2H8L4,7z"
                />
                <path
                  d="M1,3v3h1v1h1v1h1V7h1V6h1V5h1V4h1V1H7v1H6v1H5v1H4v1H3V4H2V3H1z"
                />
              </svg>`:``}
        </span>
        <span>${P(e.caption,e.mnemonic)}</span>
        ${this.renderShortcut(e)}
        <span class="opener">
          ${e.entries?h` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 7">
                  <path d="M0,0v7h1V6h1V5h1V4h1V3H3V2H2V1H1V0H0z" />
                </svg>
                ${this.renderSubmenu(e,t)}`:``}
        </span>
      </div>
    `}renderSubmenu(e,t){return t===this.openSubmenu?h`<paint-menu
          class="submenu"
          ?controlled="${this.controlled}"
          ?fitsPage="${this.fitsPage}"
          level="1"
          .highlighted="${this.subHighlighted}"
          .label="${e.caption}"
          .entries="${e.entries??[]}"
          .drawingContext="${this.drawingContext}"
        ></paint-menu>`:h``}isChecked(e){return!!(e.instance?.isChecked&&e.instance.isChecked(this.drawingContext))}isDisabled(e){return!_1(e,this.drawingContext)}handleKey(e){let t=v1(this.entries,this.highlighted,e,e=>_1(e,this.drawingContext));return t.type===`highlight`?this.highlight(t.index):t.type===`choose`&&this.execute(this.entries[t.index]),t.type===`close`}takeFocus(){this.renderRoot.querySelector(`div.frame`)?.focus({preventScroll:!0})}getEntryClass(e,t){return[`menu-entry`,e.isDefault?`default`:``,this.isDisabled(e)?`disabled`:``,t===this.highlighted?`highlighted`:``].join(` `)}highlight(e){this.highlighted=e;let t=this.entries[e];this.setHelpText(t&&`helpText`in t?t.helpText:void 0)}highlightUnderPointer(e,t){this.isFromSubmenu(e)||(this.controlled?this.tell(`highlight`,t,e):this.highlighted!==t&&this.highlight(t))}onPointerMove(e,t,n){this.highlightUnderPointer(e,n),!this.controlled&&!this.isFromSubmenu(e)&&h8(e)&&this.chooseAtRightRelease(t)}isEntry(e){let t=this.entries[e];return!!t&&!(`separator`in t)}isSeparator(e){let t=this.entries[e];return!!t&&`separator`in t}getOwnScale(){return Sn(this.getBoundingClientRect().width,Number.parseFloat(getComputedStyle(this).width))}onFramePointerMove(e){let t=e.target;if(!this.controlled||this.level||this.isFromSubmenu(e)||t.hasPointerCapture?.(e.pointerId))return;let n=this.getSeparatorAt(e.clientX,e.clientY);n>=0?this.tell(`separator`,n,e):t.classList.contains(`frame`)&&this.leaveSeparator(e)}leaveSeparator(e){this.controlled&&this.isSeparator(this.highlighted)&&this.tell(`leave`,-1,e)}enterWindow(e){this.controlled&&this.level&&this.tell(`enter`,-1,e)}getLeaveType(e,t){return t?`leave`:this.level||e?.getRootNode()===this.renderRoot?`leave-frame`:`leave`}getSeparatorAt(e,t){let n=Array.from(this.renderRoot.querySelectorAll(`paint-ruler`)),r=this.entries.flatMap((e,t)=>`separator`in e?[t]:[]),i=this.getOwnScale(),a=n.findIndex(n=>{let{marginTop:r,marginBottom:a}=getComputedStyle(n),{left:o,right:s,top:c,bottom:l}=n.getBoundingClientRect();return function(e,t,n){return e>=n.left&&e<n.right&&t>=n.top-n.marginTop&&t<n.bottom+n.marginBottom}(e,t,{left:o,right:s,top:c,bottom:l,marginTop:Number.parseFloat(r)*i,marginBottom:Number.parseFloat(a)*i})});return a<0?-1:r[a]??-1}onPointerLeave(e){if(this.controlled){let t=e.relatedTarget,n=!!t?.closest(`.menu-entry`);if(!this.level&&n)return;this.tell(this.getLeaveType(t,n),-1,e)}else this.highlight(-1)}onPointerUp(e,t,n){this.isFromSubmenu(e)||(this.controlled?this.tell(`release`,n,e):e.button===2&&this.chooseAtRightRelease(t))}onClick(e,t,n){this.isFromSubmenu(e)||(this.controlled?this.tell(`click`,n,e):this.execute(t))}isFromSubmenu(e){let t=e.composedPath();if(t.slice(0,t.indexOf(this)).some(e=>e instanceof tN))return!0;let n=this.renderRoot.querySelector(`paint-menu`)?.getBoundingClientRect();return!!n&&e.clientX>=n.left&&e.clientX<n.right&&e.clientY>=n.top&&e.clientY<n.bottom}tell(e,t,n){let r=`pointerType`in n?n.pointerType:`mouse`;this.dispatchEvent(new CustomEvent(`menu-pointer`,{detail:{type:e,level:+!!this.level,index:t,button:n.button,pointerType:String(r),clientX:n.clientX,clientY:n.clientY},bubbles:!0,composed:!0}))}renderShortcut({shortcut:e}){return this.hideShortcuts||!e?h`<span></span>`:h`<span class="shortcut">${e}</span>`}execute(e){!this.isDisabled(e)&&e.instance?.execute&&(this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e.instance.execute.bind(e.instance),bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`action-executed`,{bubbles:!0,composed:!0})))}setHelpText(e){this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:e,bubbles:!0,composed:!0}))}};N([y()],Z.prototype,`entries`,void 0),N([y()],Z.prototype,`drawingContext`,void 0),N([y({type:Boolean})],Z.prototype,`hideShortcuts`,void 0),N([y()],Z.prototype,`label`,void 0),N([b()],Z.prototype,`highlighted`,void 0),N([y({type:Boolean})],Z.prototype,`controlled`,void 0),N([y({type:Number})],Z.prototype,`level`,void 0),N([y({type:Boolean})],Z.prototype,`fitsPage`,void 0),N([y({type:Boolean})],Z.prototype,`byPointer`,void 0),N([y({type:Number})],Z.prototype,`openSubmenu`,void 0),N([y({type:Number})],Z.prototype,`subHighlighted`,void 0),N([y({type:Boolean})],Z.prototype,`leftClickStopsRightChoice`,void 0),Z=tN=N([v(`paint-menu`)],Z);var Q={item:-1,open:!1,highlight:-1,sub:-1,subHighlight:-1,subActive:!1},nN={left:2,top:2,right:1,bottom:1},rN=e=>!!e&&!(`separator`in e)&&!!e.entries,iN={sub:-1,subHighlight:-1,subActive:!1,subLeft:void 0,subEscapeHighlights:void 0,subPointerAway:void 0},aN=(e,t)=>e[t]?.entries??[],oN=e=>e.findIndex(e=>!(`separator`in e));function sN(e,t,n){return{...Q,item:t,open:!0,highlight:n?oN(aN(e,t)):-1}}function cN(e,t){let n=Et(t);return n?e.findIndex(({mnemonic:e})=>e?.toLowerCase()===n):-1}function lN(e,t,n,r=NaN,i=`mouse`,a){let o=i===`touch`?NaN:r;if(e.open&&e.item===n){let t=e.touchOpened===n,r=o-(e.openedAt??NaN)<500&&function(e,t){if(!e||!t)return!0;let n=t.x-e.x,r=t.y-e.y,{left:i,top:a,right:o,bottom:s}=nN;return n>=-i&&n<=o&&r>=-a&&r<=s}(e.openedFrom,a);return{...e,closeAtRelease:!t&&!r,openedAt:void 0,openedFrom:void 0,touchOpened:void 0,armed:void 0}}return{...sN(t,n,!1),openedAt:o,openedFrom:a}}function uN(e){return e.touchOpened===void 0?e:{...e,touchOpened:void 0}}function dN(e,t,n,r=`mouse`){return e.item<0||e.item===n?e:e.open?{...sN(t,n,!1),closeAtRelease:e.closeAtRelease,touchOpened:r===`touch`?n:void 0}:{...e,item:n}}function fN(e,t,n=!1){return t===1?{...e,subHighlight:-1,subLeft:e.subHighlight>=0?e.subHighlight:-1}:!n&&e.sub>=0&&e.sub===e.highlight&&e.subLeft!==void 0?{...e,subLeft:void 0,subPointerAway:e.subActive,subEscapeHighlights:!e.subEscapeHighlights&&e.subActive}:{...e,highlight:-1}}function pN(e,t,n=!0){return mN(e,t,n)?e:e.item<0?{...e,armed:void 0}:Q}function mN(e,t,n=!0){return t===2&&(e.open||n&&$(e))}var hN=(e,t,n)=>(t+n+e.length)%e.length;function gN(e,t){if(yN(e)){if(e.subActive&&e.subEscapeHighlights){let n=aN(t,e.item)[e.sub].entries;return{...e,subHighlight:oN(n),subLeft:void 0,subEscapeHighlights:!1}}return{...e,...iN}}return{...Q,item:e.item}}function _N(e,t){let n=aN(t,e.item)[e.highlight];return{...e,sub:e.highlight,subHighlight:oN(n.entries),subActive:!0,subLeft:void 0,subEscapeHighlights:!1,subPointerAway:!0}}function vN(e,t,n){if(!n&&yN(e))return gN(e,t);let r=aN(t,e.item);return n&&e.sub<0&&rN(r[e.highlight])?_N(e,t):sN(t,hN(t,e.item,n?1:-1),!0)}function yN(e){return e.sub>=0&&e.sub===e.highlight}var bN=(e,t)=>t.key===`Enter`&&e.subHighlight<0;function xN(e,t,n,{inSub:r,index:i}){return!r&&n.entries?{state:_N({...e,highlight:i},t)}:{state:Q,choose:n}}function $({item:e}){return e>=0}var SN=class extends _{constructor(...e){super(...e),this.entries=[],this.drawingContext=M,this.state=Q,this.heldFromBar=!1,this.openedByPointer=!1,this.keepsContextMenu=!1,this.focusBefore=null,this.keyDownListener=e=>this.onKey(e,`down`),this.keyUpListener=e=>this.onKey(e,`up`),this.pointerDownListener=(e,t)=>this.onPagePointerDown(e,t),this.pointerUpListener=e=>this.onPagePointerUp(e),this.pointerMoveListener=e=>{this.pointerAt=`${e.clientX},${e.clientY}`},this.pointerCancelListener=()=>this.onPointerEnd(),this.contextMenuListener=e=>this.onPageContextMenu(e),this.resizeListener=()=>this.close(),this.blurListener=()=>this.onWindowBlur(),this.stopListeningToPointer=[],this.visibilityListener=()=>{document.hidden&&this.onWindowBlur()},this.isEnabled=e=>_1(e,this.drawingContext)}static get styles(){return o`
      /* A larger font makes the bar higher (the app's own). */
      :host {
        background-color: var(--button-face);
        display: flex;
        flex-shrink: 0;
        min-height: 20px;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
      }

      ul {
        list-style-type: none;
        display: flex;
        margin: 0;
        padding: 1px 0;
      }

      li {
        padding: 1px 6px;
        position: relative;
      }

      /*
       * Measured in Windows 95 Paint: the item whose menu is open, and the
       * one that the keys mark, are navy with white text; an item under the
       * pointer shows nothing while the bar is not active.
       */
      li.active {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this.keyDownListener,!0),window.addEventListener(`keyup`,this.keyUpListener,!0),this.stopListeningToPointer=[g1(this,`pointerdown`,this.pointerDownListener),g1(this,`pointerup`,this.pointerUpListener)],window.addEventListener(`pointermove`,this.pointerMoveListener,{capture:!0,passive:!0}),window.addEventListener(`pointercancel`,this.pointerCancelListener,!0),window.addEventListener(`contextmenu`,this.contextMenuListener,!0),window.addEventListener(`resize`,this.resizeListener),window.addEventListener(`blur`,this.blurListener),document.addEventListener(`visibilitychange`,this.visibilityListener),this.stopFollowingActivity=ci(e=>{e!==`press`&&!C(this)&&this.close()})}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this.keyDownListener,!0),window.removeEventListener(`keyup`,this.keyUpListener,!0),this.stopListeningToPointer.forEach(e=>e()),window.removeEventListener(`pointermove`,this.pointerMoveListener,!0),window.removeEventListener(`pointercancel`,this.pointerCancelListener,!0),window.removeEventListener(`contextmenu`,this.contextMenuListener,!0),window.removeEventListener(`resize`,this.resizeListener),window.removeEventListener(`blur`,this.blurListener),document.removeEventListener(`visibilitychange`,this.visibilityListener),this.stopFollowingActivity?.(),clearTimeout(this.subMenuTimer)}render(){let{state:e}=this;return h`
      <ul
        role="menubar"
        @contextmenu="${e=>e.preventDefault()}"
        @menu-pointer="${e=>this.onMenuPointer(e.detail)}"
      >
        ${this.entries.map((t,n)=>h`
            <li
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded="${e.open&&e.item===n}"
              class="${e.item===n?`active`:``}"
              @pointerdown="${e=>this.onItemPointerDown(e,n)}"
              @pointerup="${e=>this.onItemPointerUp(e)}"
              @pointermove="${e=>this.onItemChord(e,n)}"
              @pointerenter="${e=>this.onItemEnter(e,n)}"
              @mousedown="${e=>e.preventDefault()}"
            >
              ${P(t.caption,t.mnemonic)}
              ${e.open&&e.item===n?h`<paint-menu
                      controlled
                      fitsPage
                      ?byPointer="${this.openedByPointer}"
                      .label="${t.caption}"
                      .entries="${t.entries??[]}"
                      .drawingContext="${this.drawingContext}"
                      .highlighted="${e.highlight}"
                      .openSubmenu="${e.sub}"
                      .subHighlighted="${e.subHighlight}"
                    ></paint-menu>`:``}
            </li>
          `)}
      </ul>
    `}updated(e){let t=e.get(`state`);if(!t)return;let{state:n}=this;n.open&&(!t.open||t.item!==n.item)&&this.takeFocus(t.item<0||!t.open);let r=function(e,t){if(e.item<0)return;let n=aN(t,e.item),r=n[e.sub],i=yN(e)&&e.subHighlight>=0&&r?.entries?r.entries[e.subHighlight]:n[e.highlight];return e.open&&i&&!(`separator`in i)?i.helpText:``}(n,this.entries);($(t)||$(n))&&(r===this.helpText&&$(n)||this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:r,bubbles:!0,composed:!0}))),this.helpText=r,$(t)!==$(n)&&(this.dispatchEvent(new CustomEvent(`menu-bar-active`,{detail:$(n),bubbles:!0,composed:!0})),this.endKey=void 0)}close(){this.setState(Q)}get active(){return $(this.state)}get endingKey(){return this.endKey}takesHelpText(e){return function(e,t){return t||!$(e)}(this.state,e.composedPath().includes(this))}setState(e,t=!1){e.open&&(!this.state.open||e.item!==this.state.item)&&(this.openedByPointer=t),$(e)&&e.open||clearTimeout(this.subMenuTimer),e.open||this.restoreFocus(),this.state=e}setStateByPointer(e){this.setState(e,!0)}apply({state:e,choose:t}){this.setState(e);let n=t?.instance?.execute;t&&n&&this.isEnabled(t)&&this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:n.bind(t.instance),bubbles:!0,composed:!0}))}release(e,t){let n=this.state.open;this.apply(`state`in e?e:{state:e}),n&&!this.state.open&&t===`touch`&&a2()}onWindowBlur(){var e;this.setState((e=this.state).item>=0||e.armed?Q:e)}restartSubMenuDelay(){clearTimeout(this.subMenuTimer),this.subMenuTimer=setTimeout(()=>{this.setState(function(e,t){let n=aN(t,e.item),r=e.open&&rN(n[e.highlight])?e.highlight:-1;return r===e.sub?e:{...e,...iN,sub:r}}(this.state,this.entries))},400)}leaveEntry(e){this.setState(e),e.sub>=0&&e.highlight!==e.sub&&this.restartSubMenuDelay()}onItemPointerDown(e,t){if(!this.isOnItem(e)||w(this))return;let n=e.target;n.hasPointerCapture?.(e.pointerId)&&n.releasePointerCapture(e.pointerId),this.resting=void 0,e.button===0&&(this.heldFromBar=!0,this.setStateByPointer(lN(this.state,this.entries,t,e.timeStamp,e.pointerType,{x:e.clientX,y:e.clientY})))}onItemChord(e,t){e.button===0&&(e.buttons&1?this.onItemPointerDown(e,t):this.onItemPointerUp(e))}onItemPointerUp(e){var t;this.isOnItem(e)&&e.button===0&&this.release((t=this.state).closeAtRelease?Q:uN(t),e.pointerType)}onItemEnter(e,t){this.setStateByPointer(dN(this.state,this.entries,t,e.pointerType))}onMenuPointer(e){var t;if(this.isResting(e))return;let{type:n,level:r,index:i,button:a,pointerType:o}=e,{state:s,entries:c}=this;if(n===`highlight`){let[e,t]=function(e,t,n){if(t===1)return[{...e,highlight:e.sub,subHighlight:n,subActive:!0,subLeft:void 0,subPointerAway:!1},!1];if(n===e.highlight)return[n===e.sub?function(e){let{subActive:t,subLeft:n,subPointerAway:r}=e;return t?r?{...e,subHighlight:-1,subPointerAway:!1,subEscapeHighlights:!e.subEscapeHighlights}:n===void 0?e:{...e,subHighlight:n>=0?n:e.subHighlight,subLeft:void 0,subEscapeHighlights:!e.subEscapeHighlights}:n===void 0?e:{...e,subLeft:void 0}}(e):e,!1];let r=n===e.sub;return[{...e,highlight:n,...r?iN:{}},!0]}(s,r,i);this.setState(e),t&&this.restartSubMenuDelay()}else n===`leave`||n===`leave-frame`&&!r?this.leaveEntry(fN(s,r,n!==`leave`)):n===`leave-frame`?this.setState(function(e){return{...e,subHighlight:-1,subLeft:-1}}(s)):n===`enter`?this.setState((t=s).sub>=0&&t.subLeft===void 0?{...t,subLeft:-1}:t):n===`separator`?this.setState(function(e,t){return e.highlight===t?e:{...e,...iN,highlight:t}}(s,i)):n===`click`&&r===0?this.setState(function(e,t,n){return rN(aN(t,e.item)[n])?{...e,highlight:n,sub:n,subHighlight:-1}:e}(s,c,i)):n===`release`&&a===0&&this.release(function(e,t,n,r,i){let a=aN(t,e.item),o=(n===1?a[e.sub]?.entries??[]:a)[r];return!o||`separator`in o||o.entries||!i(o)?{state:e}:{state:Q,choose:o}}(s,c,r,i,this.isEnabled),o)}isResting({type:e,clientX:t,clientY:n}){let{resting:r}=this;if(!r||e===`release`||e===`click`)return this.resting=void 0,!1;let i=`${t},${n}`;return r.at===void 0||i===r.at?(r.at=i,!0):(this.resting=void 0,!1)}isOnItem(e){let{menu:t}=this;if(!t||!e.composedPath().includes(t))return!0;let n=e.currentTarget,r=t=>e.clientX>=t.left&&e.clientX<t.right&&e.clientY>=t.top&&e.clientY<t.bottom;return r(n.getBoundingClientRect())&&!r(t.getBoundingClientRect())}isOnBar(e){let t=new Set(this.shadowRoot?.querySelectorAll(`li`));return e.composedPath().some(e=>t.has(e))}onPagePointerDown(e,t){if($(this.state)&&w(this))return;if(this.isOnBar(e)){this.heldFromBar=e.button===0;return}let n=e.composedPath().includes(this.getApp()),r=function(e,t,n,r){return mN(e,t,n)?r?`leave`:`keep`:`press`}(this.state,e.button,n,t);r===`keep`?(e.preventDefault(),e.stopImmediatePropagation(),this.keepsContextMenu=!0):r===`press`&&this.setState(pN(this.state,e.button,n))}onPagePointerUp(e){var t;this.onPointerEnd(),this.heldFromBar&&!this.isOnBar(e)&&this.release((t=this.state).open?Q:t,e.pointerType),e.button===0&&(this.heldFromBar=!1)}onPointerEnd(){let e=uN(this.state);e!==this.state&&(this.state=e)}onPageContextMenu(e){(this.state.open||this.keepsContextMenu)&&(e.preventDefault(),e.stopImmediatePropagation()),this.keepsContextMenu=!1}mayTakeKey(e){if(!C(this)||w(this)||x1.size>0||f_(this.drawingContext)||e.isComposing||e.composedPath().some(e=>e.localName===`paint-help`))return!1;let t=this.getApp(),n=function(e,t,n){if(m1(e,t)!==`around`)return t;let r=[],i=n;for(;i&&i!==t[0];)r.push(i),i=i.parentNode??i.host??null;return i?[...r,...t]:t}(t,e.composedPath(),this.getFocusInApp()),r=n[0],i=n.includes(t),a=r===window||r===document||r===document.body||r===document.documentElement;if(!i&&!a||e.altKey&&e.key!==`Alt`&&n.some(e=>!!e.keepsAltLetters))return!1;let o=e.key===`Dead`||e.key.length===1&&!/^[a-z]$/i.test(e.key);return!(e.altKey&&o&&(r instanceof HTMLTextAreaElement||r instanceof HTMLInputElement&&![`button`,`checkbox`,`radio`].includes(r.type)||r instanceof HTMLElement&&r.isContentEditable))}getFocusInApp(){let e=this.getApp();return Cn(e)?(e.shadowRoot&&br(e.shadowRoot))??e:null}getApp(){return this.getRootNode().host??this}onKey(e,t){let n=this.state;if($(n)&&w(this))return;if(!$(n)&&!this.mayTakeKey(e)){n.armed&&this.setState({...n,armed:void 0});return}let r=function(e,t,n,r,i){return n.repeat&&(n.key===`Alt`||n.key===`F10`)?{state:e}:e.item<0?{state:function(e,t,n,r){if(r===`up`)return e.armed&&n.key===e.armed?{...Q,item:0}:e;if(n.key===`Alt`||n.key===`F10`)return{...e,armed:n.key};let i=n.altKey&&!n.ctrlKey&&!n.metaKey?cN(t,n):-1;return i>=0?sN(t,i,!0):{...e,armed:void 0}}(e,t,n,r)}:r===`up`?{state:e}:ES(n)?{state:Q,choose:t.flatMap(e=>e.entries??[]).find(e=>`caption`in e&&e.caption===`Help Topics`)}:e.open?function(e,t,n,r){switch(n.key){case`Escape`:return{state:gN(e,t)};case`Alt`:case`F10`:return{state:Q};case`ArrowLeft`:case`ArrowRight`:return{state:vN(e,t,n.key===`ArrowRight`)}}let i=n.altKey?cN(t,n):-1;return i>=0?{state:sN(t,i,!0)}:n.altKey?{state:e}:function(e,t,n,r){let i=aN(t,e.item),a=yN(e);if(a&&bN(e,n))return{state:e};let o=a?i[e.sub].entries:i,s=v1(o,a?e.subHighlight:e.highlight,n,r);switch(s.type){case`highlight`:return{state:a?{...e,subHighlight:s.index,subActive:!0}:{...e,...iN,highlight:s.index}};case`choose`:return xN(e,t,o[s.index],{inSub:a,index:s.index});case`close`:return{state:Q};default:return{state:e}}}(e,t,n,r)}(e,t,n,i):{state:function(e,t,n){switch(n.key){case`ArrowRight`:case`ArrowLeft`:return{...e,item:hN(t,e.item,n.key===`ArrowRight`?1:-1)};case`ArrowDown`:case`ArrowUp`:case`Enter`:return sN(t,e.item,!0);case`Escape`:case`Alt`:case`F10`:return Q}if((n.ctrlKey||n.metaKey)&&!n.altKey&&Et(n))return Q;if(n.ctrlKey||n.metaKey||!n.altKey&&n.key.length!==1)return e;let r=cN(t,n);return r>=0?sN(t,r,!0):Q}(e,t,n)}}(n,this.entries,e,t,this.isEnabled);$(n)&&!$(r.state)&&(this.endKey=r.choose?void 0:e.key),this.apply(r);let i=r.state;i.open&&(i.item!==n.item||i.sub!==n.sub)&&(this.resting={at:this.pointerAt}),(i.highlight!==n.highlight||i.item!==n.item)&&clearTimeout(this.subMenuTimer),this.takesKey(e,t,n,i)&&(e.preventDefault(),e.stopImmediatePropagation())}takesKey(e,t,n,r){return!$(n)&&$(r)?!0:t===`down`&&($(n)||e.key===`F10`)}async takeFocus(e){e&&(this.focusBefore=br());let{menu:t}=this;await t?.updateComplete,t?.isConnected&&t.takeFocus()}restoreFocus(){let e=this.focusBefore;this.focusBefore=null,this.matches(`:focus-within`)&&e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}};N([y({attribute:!1})],SN.prototype,`entries`,void 0),N([y({attribute:!1})],SN.prototype,`drawingContext`,void 0),N([b()],SN.prototype,`state`,void 0),N([x(`paint-menu`)],SN.prototype,`menu`,void 0),SN=N([v(`paint-menu-bar`)],SN);var CN=class extends _{static get styles(){return o`
      :host {
        display: block;
        border-top: 1px solid var(--button-dark);
        border-bottom: 1px solid var(--button-light);
      }
    `}render(){return h``}};CN=N([v(`paint-ruler`)],CN);var wN=class extends _{constructor(...e){super(...e),this.helpText=``,this.coordinateText=``,this.areaText=``}static get styles(){return o`
      /*
       * A larger font makes the bar higher (the app's own).
       *
       * Measured in Windows 95 Paint: the fields keep their sizes on a
       * narrow window and what does not fit is cut off at the right. The
       * first field is at least 204 pixels wide and grows with the window
       * once the third field shows whole; the second and the third are 115
       * wide, 2 pixels apart. In pixels of Paint's window (W wide, a frame
       * of 4 pixels on each side): the first field's top line ends at x
       * max(210, W - 258) where the window has a size grip (read at W 275
       * to 700, growing from W 469 on) and at W - 240 maximized, without
       * it (800: 8 to 560, the fields at 564 and 681). Without the frame
       * and the grip, as here, the first field is the bar's width less
       * 238, at least 204.
       *
       * Not measured: a window without the size grip narrower than the
       * screen, as this bar is on a narrow page (the maximized window
       * cannot be).
       */
      :host {
        background-color: var(--button-face);
        box-sizing: border-box;
        flex-shrink: 0;
        min-height: 23px;
        display: flex;
        padding: 2px 0 0 2px;
        overflow: hidden;
      }

      paint-inset-container {
        display: flex;
        align-items: flex-end;
        margin-left: 2px;
        flex: 1 0 204px;
        overflow: hidden;
        white-space: nowrap;
      }

      paint-inset-container.tool {
        flex: 0 0 115px;
      }

      paint-inset-container.tool img {
        align-self: flex-start;
        margin-right: 3px;
        image-rendering: pixelated;
      }

      @media (prefers-color-scheme: dark) {
        img {
          filter: invert(1);
        }
      }
    `}render(){return h`
      <paint-inset-container corners="light"
        >${this.helpText}</paint-inset-container
      >
      <paint-inset-container class="tool" corners="dark">
        <img
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPCAYAAAA71pVKAAAAOklEQVQokWPAAv5jE8QGmIhVSHXNFIP/SJiBAZX+z4BdnIGUsCEaEGsiVnV0iapB5uchbjN+moHhPwBmmBjumUjVpgAAAABJRU5ErkJggg=="
          alt=""
        />
        ${this.coordinateText}
      </paint-inset-container>
      <paint-inset-container class="tool" corners="dark">
        <img
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPAQMAAAABGAcJAAAABlBMVEUAAAAAAAClZ7nPAAAAAXRSTlMAQObYZgAAAChJREFUCB1jYBJiYOJiYPoHJoUYgODXKhCpxMSgACZXMDAUgdm/VgEAbW0GLYF8fC8AAAAASUVORK5CYII="
          alt=""
        />
        ${this.areaText}
      </paint-inset-container>
    `}};N([y()],wN.prototype,`helpText`,void 0),N([y()],wN.prototype,`coordinateText`,void 0),N([y()],wN.prototype,`areaText`,void 0),wN=N([v(`paint-status-bar`)],wN);function TN(e){return{...e,mnemonic:void 0}}var EN=[TN(bC),{separator:!0},TN(xC),TN(SC),TN(CC),TN(wC),TN(TC),{separator:!0},TN(uE)];function eP(e,t,n){let r=[],i=0;for(let a of e.split(`
`)){for(let e of tP(a,t,n))r.push({start:i+e.start,text:e.text});i+=a.length+1}return r}function tP(e,t,n){let r=[],i=0;for(;i<e.length&&n(e.slice(i))>t;){let a=rP(e,i,nP(e,i,t,n));r.push({start:i,text:e.slice(i,a)}),i=a}return(i<e.length||r.length===0)&&r.push({start:i,text:e.slice(i)}),r}function nP(e,t,n,r){let i=aP(e,t);for(let a=aP(e,i);a<=e.length&&r(e.slice(t,a))<=n;a=aP(e,a))i=a;return i}function rP(e,t,n){if(iP(e[n]))return iP(e[n-1])?n:n+1;let r=Math.max(e.lastIndexOf(` `,n-1),e.lastIndexOf(`	`,n-1))+1;return r>t?r:n}function iP(e){return e===` `||e===`	`}function aP(e,t){return t+((e.codePointAt(t)??0)>65535?2:1)}function oP(e,t,n,{inputType:r,data:i}){let a=r===`insertLineBreak`||r===`insertParagraph`?`
`:i;if(!(r.startsWith(`insert`)&&r!==`insertCompositionText`)||a===null)return;let o=a.split(/\r\n?/).join(`
`);return e.slice(0,t)+o+e.slice(n)}function sP(e,t){let{line:n}=function(e,t){let n=0;for(;n+1<e.length&&e[n+1].start<=t;)n++;return{line:n,column:t-e[n].start}}(e,t.index),r=e[n-1],i=r&&r.start+r.text.length===e[n].start;return t.atLineEnd&&i&&e[n].start===t.index?n-1:n}function cP(e,t,n){return 1+Math.round(n(e.text.slice(0,t-e.start)))}function lP(e,t){let{start:n,text:r}=e[t],i=n+r.length;return{index:i,atLineEnd:e[t+1]?.start===i}}function uP(e,t,n,r){let{start:i,text:a}=e[t];for(let o=i;o<i+a.length;){let i=pP(e[t],o);if(n<cP(e[t],i,r))return{index:o};o=i}return lP(e,t)}function dP(e){return e===` `||e===`	`}function fP(e,t){let n=e[t],r=e[t-1];return n===`
`||!dP(n)&&(dP(r)||r===`
`)}function pP({start:e,text:t},n){return n+((t.codePointAt(n-e)??0)>65535?2:1)}function mP(e,t,n){let r=n>0?t:t-2,i=(e.codePointAt(r)??0)>65535?2:1;return Math.max(0,Math.min(e.length,t+n*i))}function hP(e,t,n,r,i){let a=sP(t,n);switch(r){case`left`:return{index:mP(e,n.index,-1)};case`right`:return{index:mP(e,n.index,1)};case`lineStart`:return{index:t[a].start};case`lineEnd`:return lP(t,a);case`textStart`:return{index:0};case`textEnd`:return{index:e.length};case`wordLeft`:case`wordRight`:return{index:gP(e,n.index,r===`wordRight`)};default:{let e=a+(r===`down`?1:-1);return e<0||e>=t.length?n:uP(t,e,cP(t[a],n.index,i),i)}}}function gP(e,t,n){let r=t;do r+=n?1:-1;while(r>0&&r<e.length&&!fP(e,r));return Math.max(0,Math.min(e.length,r))}var _P={isLost:!1,blocksTextCommands:!1,showsCaret:!1,keepsShortcuts:!1},vP={click:_P,released:{isLost:!0,blocksTextCommands:!1,showsCaret:!1,keepsShortcuts:!1},sizeMessage:{isLost:!0,blocksTextCommands:!0,showsCaret:!0,keepsShortcuts:!0},fontsWindow:{isLost:!1,blocksTextCommands:!1,showsCaret:!1,keepsShortcuts:!1}};function yP(e){return vP[e]}var bP={ArrowLeft:[`left`,`wordLeft`],ArrowRight:[`right`,`wordRight`],ArrowUp:[`up`,void 0],ArrowDown:[`down`,void 0],Home:[`lineStart`,`textStart`],End:[`lineEnd`,`textEnd`]},xP={z:`undo`,x:`cut`,c:`copy`,v:`paste`,l:`selectAll`};function SP({key:e,code:t,ctrlKey:n,metaKey:r,shiftKey:i,altKey:a}){let o=n||r;if(a)return e===`Backspace`?{type:`undo`}:e===`Enter`||e===`Tab`?{type:`ignore`}:void 0;if(e in bP)return function(e,t){return e?{type:`move`,move:e,extend:t}:{type:`ignore`}}(bP[e][+!!o],i);if(o)return function(e,t,n){if(!n&&e.toLowerCase()===`h`)return{type:`deleteBack`};switch(e){case`Enter`:return{type:`insert`,text:`
`};case`Tab`:return{type:`insert`,text:`	`};case`Delete`:return{type:`deleteToLineEnd`};case`Insert`:return{type:`copy`};case`Backspace`:return{type:`ignore`}}let r=xP[e.toLowerCase()];return r&&!(t&&r===`selectAll`)?{type:r}:void 0}(e,i,r);if(i&&e===`Delete`)return{type:`cut`};if(i&&e===`Insert`)return{type:`paste`};switch(e){case`Enter`:return{type:`insert`,text:`
`};case`Tab`:return{type:`insert`,text:`	`};case`Backspace`:case`Delete`:return{type:`native`};case`Insert`:case`PageUp`:case`PageDown`:return{type:`ignore`}}return t===`NumpadAdd`||t===`NumpadSubtract`?{type:`ignore`}:void 0}function CP({key:e,ctrlKey:t,metaKey:n,shiftKey:r},i){return i?n&&e.toLowerCase()===`v`:t&&e.toLowerCase()===`v`||r&&e===`Insert`}function wP(e,{start:t,removed:n,inserted:r}){return{text:e.slice(0,t)+n+e.slice(t+r.length),selectionStart:t,selectionEnd:t+n.length,undo:{start:t,removed:r,inserted:n,canJoin:!1}}}var TP=`abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ`,EP=8;function eF(e){let t=0;for(let n of TP)t+=e(n);return EP*Math.round(t/52)}function tF(e,t,n){let r=[],i=0;return e.split(`	`).forEach((e,a)=>{a>0&&(i=function(e,t){return t>0?(Math.floor(e/t)+1)*t:e}(i,n)),e&&(r.push({text:e,left:i}),i+=t(e))}),{runs:r,width:i}}function nF(e,t,n,r){let i=t=>e.measureText(t).width,{runs:a,width:o}=tF(t,i,eF(i));for(let{text:t,left:i}of a)e.fillText(t,n+i,r);return o}var rF=530,iF=`#000080`,aF=`#ffffff`,oF=class extends _{constructor(...e){super(...e),this.editingActive=!1,this.hasHeldText=!1,this.drawingContext=M,this.hasRoom=!0,this.keys=_P,this.focusInListener=()=>this.updateCaret(),this.focusOutListener=()=>{requestAnimationFrame(()=>this.updateCaret())}}get heldText(){return this.hasHeldText}static get styles(){return o`
      /*
       * The box is placed from the upper left corner of the picture, so it
       * moves with the picture when that is scrolled. Measured in Windows
       * 95 Paint once, not built: a box made by a drag across a scroll and
       * left open stayed where it was on the screen while the picture was
       * scrolled, and the text then landed in the picture where the box
       * stood.
       */
      :host {
        position: relative;
        place-self: start;
        width: 0;
        height: 0;
      }

      /* The field lays out the user's text, see userTextStyles. */
      textarea {
        ${dM}
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        border: 0;
        /*
         * The lines begin in the second column of the box. Measured in
         * Windows 95 Paint: a line takes characters as long as they are at
         * most two pixels narrower than the box.
         */
        padding: 0 1px;
        /* Lines break as near as the browser can to getLines(). */
        white-space: break-spaces;
        overflow-wrap: break-word;
        background-color: transparent;
        color: transparent;
        caret-color: transparent;
        resize: none;
        outline: 0;
        /* The pointer of a frame that is held, see the canvas. */
        cursor: var(--held-cursor, text);
        overflow: hidden;
      }

      /* The selection is drawn with the text, see drawSelection(). */
      textarea::selection {
        background-color: transparent;
        color: transparent;
      }

      div.caret {
        position: absolute;
        top: 0;
        left: 0;
        width: 2px;
        background-color: white;
        mix-blend-mode: difference;
        pointer-events: none;
        animation: blink ${rF*2}ms steps(1) infinite;
      }

      div.caret[hidden] {
        display: none;
      }

      @keyframes blink {
        50% {
          visibility: hidden;
        }
      }
    `}firstUpdated(e){if(super.firstUpdated(e),!this.textarea)throw Error(`Textarea not found.`);let t=this.textarea;(function(e,t){let n=S(e);n&&gb.set(n,t)})(this,this),this.togglePageListeners(!0),t.addEventListener(`beforeinput`,e=>{e.inputType===`historyUndo`&&this.undo(),e.inputType.startsWith(`history`)&&(e.preventDefault(),e.stopImmediatePropagation())}),t.addEventListener(`beforeinput`,e=>this.keepTextBefore(e)),t.addEventListener(`paste`,e=>{let t=(e.clipboardData?.getData(`text/plain`)??``).replaceAll(/\r\n?/g,`
`);t&&!this.fitsPaste(t)&&(e.preventDefault(),this.showNoRoomToPaste())}),t.addEventListener(`compositionstart`,()=>{this.textBeforeComposition=this.getTextNow()}),t.addEventListener(`compositionend`,()=>{this.settleText(this.textBeforeComposition),this.textBeforeComposition=void 0,this.drawPreview(),this.updateCaret()});for(let e of[`dragstart`,`drop`])t.addEventListener(e,e=>e.preventDefault());t.addEventListener(`input`,e=>{this.growTextBox(e),this.hasHeldText||=t.value!==``,requestAnimationFrame(()=>t.scrollTop=0),this.drawPreview()}),t.addEventListener(`keydown`,e=>{if(this.onKeyDown(e),wS(e))return;let{element:t}=this.drawingContext;t?.holdsTextBox&&e.key===`Enter`?(e.preventDefault(),t.releaseTextBox?.()):e.key===`Escape`&&t?.endsTextBox?t.cancel?.():e.key===`Escape`&&this.mayDiscardOnEscape()&&this.discardTextBox()}),this.listenToPointer(t);for(let e of[`input`,`selectionchange`,`keyup`,`pointerup`])t.addEventListener(e,()=>this.updateCaret());t.addEventListener(`selectionchange`,()=>{this.drawingContext.text.active&&this.drawPreview()}),t.addEventListener(`focus`,()=>this.updateCaret()),t.addEventListener(`blur`,e=>{this.keepKeys(e),this.updateCaret()})}mayDiscardOnEscape(){let{element:e}=this.drawingContext,t=f_(this.drawingContext);return!w(this)&&(!t||!!e?.endedTextBoxDrag)}isPressHeld(){let{element:e}=this.drawingContext;return!!e?.holdsTextBox||!!e?.endsTextBox}keepKeys({relatedTarget:e}){e||this.takeKeysBack()}takeKeysBack(){let e=C(this)&&!w(this)&&!this.keys.isLost;this.drawingContext.text.active&&e&&this.textarea?.focus({preventScroll:!0})}togglePageListeners(e){let t=e?document.addEventListener.bind(document):document.removeEventListener.bind(document);t(`focusin`,this.focusInListener),t(`focusout`,this.focusOutListener)}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.togglePageListeners(!0),this.stopFollowingActivity=ci(()=>{C(this)&&S(br(wn(this)))!==S(this)&&this.takeKeysBack()})}disconnectedCallback(){super.disconnectedCallback(),this.togglePageListeners(!1),this.stopFollowingActivity?.()}getTextNow(){let{textarea:e}=this;if(!e)return;let{value:t,selectionStart:n,selectionEnd:r,selectionDirection:i}=e;return{value:t,selectionStart:n,selectionEnd:r,selectionDirection:i,lines:this.countLines()}}keepTextBefore(e){if(w(this)||this.isPressHeld()){e.preventDefault();return}let t=this.getTextNow(),n=t?oP(t.value,t.selectionStart,t.selectionEnd,e):void 0;t!==void 0&&n!==void 0&&this.getGrownHeight(t.lines,this.countLines(n))===void 0&&e.cancelable?e.preventDefault():this.textBefore=t}growTextBox({isComposing:e}){let t=this.textTaken&&{...this.textTaken,lines:this.countLines(this.textTaken.value)},n=this.textBefore??t;this.textBefore=void 0,e||this.settleText(n)}getGrownHeight(e,t){let{canvas:n,text:r}=this.drawingContext,i=xg(r);if(!n||!i)return i?.height??0;let{pitch:a}=this.getFont(),o=function(e,t){let n=t&&t.y+t.height;return n!==void 0&&n<e.height?n-3:gg(e,t)}(n,ec(this.drawingContext));return this.hasRoom?_g(i,e,t,a,o):wg(i,a,o)}measureRoom(){let{previewContext:e,text:t}=this.drawingContext,n=xg(t);!e||!n?this.hasRoom=!0:(this.hasRoom=Cg(n,u_(e,t),this.getFont().pitch,t.reach),this.measuredSize={width:n.width,height:n.height})}measureRoomAgain(){let{previewContext:e,text:t}=this.drawingContext,n=xg(t),r=this.measuredSize,i=!!n&&!!r&&(n.width!==r.width||n.height!==r.height);!this.hasRoom&&i&&e&&(this.measureRoom(),this.hasRoom&&this.textarea&&(this.textarea.value=``,this.forgetText()))}forgetText(){this.hasHeldText=!1,this.textTaken={value:``,selectionStart:0,selectionEnd:0,selectionDirection:`none`,lines:0},this.textUndo=void 0,this.caretAtLineEnd=void 0}settleText(e){let{textarea:t}=this,{element:n,text:r}=this.drawingContext;if(!e||!t||!xg(r))return;let i=w(this)||this.isPressHeld()?void 0:this.getGrownHeight(e.lines,this.countLines());i===void 0?(t.value=e.value,t.setSelectionRange(e.selectionStart,e.selectionEnd,e.selectionDirection)):(this.keepUndo(e),i>(r.height??0)&&(this.textUndo=void 0),this.textTaken=this.getTextNow(),i!==r.height&&(r.height=i,k(n)))}render(){let{context:e,previewContext:t,text:n}=this.drawingContext;this.editingActive&&!n.active&&this.commitTextBox(),this.style.display=n.active?`block`:`none`,!this.editingActive&&n.active?(this.forgetText(),this.giveKeysBack(),this.measureRoom()):n.active&&this.measureRoomAgain(),this.editingActive=n.active;let r=!fb(wn(this))&&!this.keys.isLost;return e&&t&&n.active&&r&&(this.textarea?.focus({preventScroll:!0}),this.textarea?.scroll(0,0)),h`<textarea style="${E(this.getTextAreaStyle())}"></textarea>
      <div class="caret" hidden></div>
      <paint-context-menu
        label="Text"
        .entries="${EN}"
        .drawingContext="${this.drawingContext}"
        .position="${this.menuPosition}"
        @close-context-menu="${()=>this.menuPosition=void 0}"
      ></paint-context-menu>`}updated(e){super.updated(e),this.drawingContext.text.active&&this.drawPreview(),this.updateCaret()}updateCaret(){let{caret:e,textarea:t}=this,{previewContext:n}=this.drawingContext;if(!e||!t||!n)return;let r=this.shadowRoot?.activeElement===t;if(e.hidden=!this.drawingContext.text.active||!!this.drawingContext.element?.endsTextBox||!this.hasRoom||this.isTooNarrowForCaret()||!r&&!this.keys.showsCaret,e.hidden)return;let i=this.getLines(),a=this.getCaret(),o=sP(i,a),s=a.index-i[o].start,{pitch:c}=this.getFont(),l=this.getMeasure()(i[o].text.slice(0,s)),{x:u=0,y:d=0,width:f=0}=this.drawingContext.text,p=`translate(${u+function(e,t){return Math.max(1,Math.min(1+Math.round(e),t-3))}(l,f)}px, ${d+o*c}px)`,m=e.style.transform!==p||e.style.height!==`${c}px`;if(e.style.transform=p,e.style.height=`${c}px`,m)for(let t of e.getAnimations())t.currentTime=0}isTooNarrowForCaret(){let{previewContext:e,text:t}=this.drawingContext;return!!e&&Sg(t.width??0,u_(e,t))}getFont(){let{previewContext:e,text:t}=this.drawingContext;if(e)return c_(e,t);let n=o_(t.size);return{font:``,pixels:n,pitch:n,baseline:n}}countLines(e=this.textarea?.value??``){return e?this.getLines(e).length:0}getLines(e=this.textarea?.value??``){let{previewContext:t,text:n}=this.drawingContext;return t?eP(e,(n.width??0)-2,this.getMeasure()):eP(e,1/0,()=>0)}getTextAreaStyle(){let{width:e,height:t,x:n,y:r,font:i,bold:a,italic:o,underline:s}=this.drawingContext.text,{pixels:c,pitch:l}=this.getFont(),u=eF(this.getLetterMeasure());return{width:`${e}px`,height:`${t}px`,transform:`translate(${n}px, ${r}px)`,"font-family":r_(i),"font-size":`${c}px`,"font-weight":a?`bold`:`normal`,"font-style":o?`italic`:`normal`,"text-decoration":s?`underline`:`none`,"line-height":`${l}px`,"tab-size":`${u}px`}}drawPreview(){this.drawingContext.previewContext&&(A(this.drawingContext.previewContext),this.drawTextBox(this.drawingContext.previewContext),this.drawSelection(this.drawingContext.previewContext))}commitTextBox(e=!1){if(this.editingActive&&!this.drawingContext.text.active&&this.textarea&&this.drawingContext.previewContext&&this.drawingContext.context){this.editingActive=!1,A(this.drawingContext.previewContext);let t=this.textarea.value!==``;(t||e&&this.hasHeldText)&&function(e){e.history?.takeLeftPixels(mj(e))}(this.drawingContext),t&&this.drawTextBox(this.drawingContext.context),this.textarea.value=``,this.endTextBox();let n=this.hasHeldText;if(this.hasHeldText=!1,t)hj(this.drawingContext);else if(e)return n}}discardTextBox(){let{previewContext:e,text:t}=this.drawingContext;this.editingActive&&this.textarea&&(this.editingActive=!1,t.active=!1,cg(this.drawingContext),A(e),this.textarea.value=``,this.endTextBox(),k(this.drawingContext.element))}endTextBox(){Cu(this.drawingContext.element),this.updateCaret()}drawTextBox(e){let{x:t=0,y:n=0,width:r=0,height:i=0}=this.drawingContext.text;if(this.drawingContext.drawOpaque&&(e.fillStyle=this.drawingContext.colors.secondary,e.fillRect(t,n,r,i)),!this.hasRoom)return;let a=fu(this.drawingContext.colors.primary,1,this.drawingContext);if(!this.drawingContext.blackAndWhite){this.drawLetters(e,t,n,a);return}let o=document.createElement(`canvas`);o.width=r,o.height=i;let s=o.getContext(`2d`),c=mu(a);if(!s||!c||r<=0||i<=0)return;this.drawLetters(s,0,0,a);let l=e.getImageData(t,n,r,i);yu(s.getImageData(0,0,r,i).data,l.data,c),e.putImageData(l,t,n)}drawLetters(e,t,n,r){let{width:i=0,height:a=0}=this.drawingContext.text,o=this.getLines(),{font:s,pitch:c,baseline:l}=c_(e,this.drawingContext.text);e.save(),e.beginPath(),e.rect(t,n,i,a),e.clip(),e.font=s,e.fillStyle=r,o.forEach(({text:r},i)=>{let a=n+i*c+l,o=nF(e,r,t+1,a);this.drawingContext.text.underline&&e.fillRect(t+1,a+1,o,1)}),e.restore()}getCaret(){let{textarea:e}=this;if(!e)return{index:0};let{selectionStart:t,selectionEnd:n,selectionDirection:r}=e,i=r===`backward`?t:n;return{index:i,atLineEnd:this.caretAtLineEnd===i}}getAnchor(){let{textarea:e}=this;return e?e.selectionDirection===`backward`?e.selectionEnd:e.selectionStart:0}select(e,t){let{textarea:n}=this;if(!n)return;this.takeKeys(),this.caretAtLineEnd=t.atLineEnd?t.index:void 0;let r=t.index<e;n.setSelectionRange(Math.min(e,t.index),Math.max(e,t.index),r?`backward`:`forward`),this.drawPreview(),this.updateCaret()}getMeasure(){return function(e){let t=eF(e);return n=>tF(n,e,t).width}(this.getLetterMeasure())}getLetterMeasure(){let{previewContext:e}=this.drawingContext;if(!e)return()=>0;let{font:t}=this.getFont();return n=>(e.font=t,e.measureText(n).width)}onKeyDown(e){let t=w(this)||wS(e)?void 0:SP(e);t&&(e.stopPropagation(),this.isPressHeld()?e.preventDefault():t.type===`native`||t.type===`paste`&&CP(e,/Mac/.test(navigator.platform))||(e.preventDefault(),this.runCommand(t)))}async runCommand(e){let{textarea:t}=this;if(t)switch(e.type){case`move`:{let n=hP(t.value,this.getLines(),this.getCaret(),e.move,this.getMeasure());this.select(e.extend?this.getAnchor():n.index,n);return}case`insert`:this.changeText(t.selectionStart,t.selectionEnd,e.text);return;case`deleteToLineEnd`:this.deleteToLineEnd();return;case`deleteBack`:this.deleteBack();return;case`undo`:this.undo();return;case`cut`:await this.cut();return;case`copy`:await this.copy();return;case`paste`:await this.paste();return;case`selectAll`:this.selectAll()}}deleteBack(){let{textarea:e}=this;if(!e)return;let{selectionStart:t,selectionEnd:n,value:r}=e,i=Array.from(r.slice(0,t)).at(-1)??``,a=t===n?t-i.length:t;a<n&&this.changeText(a,n,``)}deleteToLineEnd(){let e=this.getLines(),t=this.getCaret(),{start:n,text:r}=e[sP(e,t)];t.index<n+r.length&&this.changeText(t.index,n+r.length,``)}changeText(e,t,n,r=[e+n.length,e+n.length],i=!0){let{textarea:a}=this,o=this.getTextNow();if(!a||!o||w(this))return!1;let s=o.value.slice(0,e)+n+o.value.slice(t);if(this.getGrownHeight(o.lines,this.countLines(s))===void 0)return!1;let c=this.textUndo;return this.takeKeys(),a.value=s,a.setSelectionRange(...r,`forward`),this.caretAtLineEnd=void 0,this.settleText(o),i||(this.textUndo=c),this.drawPreview(),this.updateCaret(),!0}keepUndo(e){let t=this.textarea?.value;t!==void 0&&t!==e.value&&(this.textUndo=function(e,t){let n=!t.inserted;if(e?.canJoin&&!e.inserted&&n){if(t.start+t.removed.length===e.start)return{...t,removed:t.removed+e.removed,canJoin:!0};if(t.start===e.start)return{...t,removed:e.removed+t.removed,canJoin:!0}}return{...t,canJoin:!0}}(this.textUndo,function(e,t,n){let r=0,i=Math.min(e.length,t.length);for(;r<i&&r<n&&e[r]===t[r];)r++;let a=0;for(;a<i-r&&e[e.length-1-a]===t[t.length-1-a];)a++;return{start:r,removed:e.slice(r,e.length-a),inserted:t.slice(r,t.length-a)}}(e.value,t,e.selectionStart)))}releaseKeys(){this.loseKeys(yP(`released`))}loseKeys(e){this.keys=e,fb(wn(this))&&function(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;e?.blur()}(),this.textarea?.blur(),this.updateCaret()}selectAllWithoutKeys(){let{textarea:e}=this;this.loseKeys(yP(`sizeMessage`)),e&&this.select(e.value.length,{index:0})}giveKeysBack(){this.keys=yP(`click`)}takeKeysToFontsWindow(){this.drawingContext.text.active&&fb(wn(this))&&(this.keys=yP(`fontsWindow`)),this.updateCaret()}blocksTextCommands(){return this.keys.blocksTextCommands}takeKeys(){!this.keys.isLost&&!fb(wn(this))&&this.textarea?.focus({preventScroll:!0})}keepsShortcuts(){return this.keys.keepsShortcuts}hasSelection(){let{textarea:e}=this;return!!e&&e.selectionStart!==e.selectionEnd}undo(){if(this.blocksTextCommands())return;let{textarea:e,textUndo:t}=this;if(!e||!t)return;let{selectionStart:n,selectionEnd:r,undo:i}=wP(e.value,t),{start:a,inserted:o}=t;this.changeText(a,a+o.length,t.removed,[n,r],!1)&&(this.textUndo=i)}getSelectedText(){let{textarea:e}=this;return e?e.value.slice(e.selectionStart,e.selectionEnd):``}async copy(){this.blocksTextCommands()||(this.takeKeys(),await this.writeSelection())}async writeSelection(){let e=this.getSelectedText();if(!e)return!1;try{return await navigator.clipboard.writeText(e),!0}catch{return!1}}async cut(){this.blocksTextCommands()||(this.takeKeys(),await this.writeSelection()&&this.clearSelection())}async paste(){if(this.blocksTextCommands())return;let{textarea:e}=this,t=``;try{t=await navigator.clipboard.readText()}catch{}if(!e||!t)return;let n=t.replaceAll(/\r\n?/g,`
`);this.fitsPaste(n)?this.changeText(e.selectionStart,e.selectionEnd,n):await this.showNoRoomToPaste()}fitsPaste(e){let t=this.getTextNow(),n=xg(this.drawingContext.text);if(!t||!n)return!0;let{value:r,selectionStart:i,selectionEnd:a}=t,o=r.slice(0,i)+e+r.slice(a);return function(e,t,n,r){return n*r<=e||n<=t}(n.height,t.lines,this.countLines(o),this.getFont().pitch)}async showNoRoomToPaste(){await vc(this,`Not enough room to paste text.
Enlarge the text area and try again.`),this.releaseKeys()}clearSelection(){if(this.blocksTextCommands())return;let{textarea:e}=this;e&&this.hasSelection()&&this.changeText(e.selectionStart,e.selectionEnd,``)}selectAll(){if(this.blocksTextCommands())return;let{textarea:e}=this;e&&this.select(0,{index:e.value.length})}listenToPointer(e){e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`pointerdown`,e=>this.onPointerDown(e)),e.addEventListener(`mousedown`,e=>this.onMouseDown(e)),e.addEventListener(`pointermove`,e=>{e.button===2&&p8(e)?this.onPointerDown(e):this.dragAnchor!==void 0&&e.buttons&1&&this.select(this.dragAnchor,this.getCaretAtPointer(e))});for(let t of[`pointerup`,`pointercancel`])e.addEventListener(t,()=>this.dragAnchor=void 0)}getPointInBox({clientX:e,clientY:t}){let{left:n,top:r}=this.textarea?.getBoundingClientRect()??{left:0,top:0};return{x:Math.floor(e-n),y:Math.floor(t-r)}}getCaretAtPointer(e){let{x:t,y:n}=this.getPointInBox(e);return function(e,t,n,r,i){let a=Math.max(0,Math.min(e.length-1,Math.floor(n/r))),{start:o,text:s}=e[a],c=o,l=1/0;for(let n=o;n<=o+s.length;n=pP(e[a],n)){let r=Math.abs(cP(e[a],n,i)-t);r<l&&(c=n,l=r)}return c===o+s.length?lP(e,a):{index:c}}(this.getLines(),t,n,this.getFont().pitch,this.getMeasure())}onPointerDown(e){let{textarea:t}=this;t&&!w(this)&&(e.button===2?(e.preventDefault(),fb(wn(this))?this.releaseKeys():this.keys.isLost||t.focus({preventScroll:!0}),this.menuPosition={x:e.clientX,y:e.clientY}):e.button===0&&t.setPointerCapture(e.pointerId))}onMouseDown(e){let{textarea:t}=this;if(e.preventDefault(),!t||w(this)||e.button!==0)return;if(this.giveKeysBack(),t.focus({preventScroll:!0}),e.detail===2){let{x:n,y:r}=this.getPointInBox(e),{start:i,end:a}=function(e,t,n,r,i,a){let o=Math.max(0,Math.min(t.length-1,Math.floor(r/i))),s=function(e,t,n){let{start:r,text:i}=e;for(let a=r;a<r+i.length;){let r=pP(e,a);if(t<cP(e,r,n))return a;a=r}return r+i.length}(t[o],n,a),c=t=>t>=0&&t<e.length&&!dP(e[t])&&e[t]!==`
`,l=Math.min(s,e.length);if(!c(l))for(;l>t[o].start&&dP(e[l-1]);)l--;for(;l>0&&c(l-1);)l--;let u=l;for(;c(u);)u++;for(;u<e.length&&dP(e[u]);)u++;return{start:l,end:u}}(t.value,this.getLines(),n,r,this.getFont().pitch,this.getMeasure());this.select(i,{index:a});return}let n=this.getCaretAtPointer(e),r=e.shiftKey?this.getAnchor():n.index;this.select(r,n),this.dragAnchor=r}drawSelection(e){let{textarea:t}=this,{x:n=0,y:r=0,width:i=0,height:a=0}=this.drawingContext.text;if(!t||!this.hasRoom||!this.hasSelection())return;let o=this.getLines(),{font:s,pitch:c,baseline:l}=c_(e,this.drawingContext.text),u=function(e,t,n,r){let i=[];return e.forEach((e,a)=>{let o=Math.max(t,e.start),s=Math.min(n,e.start+e.text.length);s>o&&i.push({line:a,left:cP(e,o,r),right:cP(e,s,r)})}),i}(o,t.selectionStart,t.selectionEnd,this.getMeasure());e.save(),e.beginPath(),e.rect(n,r,i,a),e.clip();for(let{line:t,left:i,right:a}of u){let u=r+t*c;e.save(),e.beginPath(),e.rect(n+i,u,a-i,c),e.clip(),rm(e,iF),e.fillRect(n+i,u,a-i,c),e.font=s,rm(e,aF),nF(e,o[t].text,n+1,u+l),e.restore()}e.restore()}};N([y()],oF.prototype,`drawingContext`,void 0),N([x(`textarea`)],oF.prototype,`textarea`,void 0),N([x(`div.caret`)],oF.prototype,`caret`,void 0),N([b()],oF.prototype,`menuPosition`,void 0),oF=N([v(`paint-text-area`)],oF);var sF=class{constructor(e){this.show=e,this.armed=!1,this.shown=!1,this.clicked=!1,this.shownBeforeBar=!1}enter(e,t,n){this.clicked=!1,this.shownBeforeBar=!1,this.armed=!t||!(f_(t)&&t.tool===T_),n&&cF(n)&&this.tipShown(e)}tipShown(e){this.armed&&!this.shown&&(this.shown=!0,this.show(e))}press(e){this.shownBeforeBar||this.tipShown(e)}click(e){this.clicked=!0,this.armed&&!this.shown&&this.show(e)}menuBarTookField(){this.shownBeforeBar||=this.shown,this.shown=!1,this.clicked=!1}leave(){this.shown&&!this.clicked&&this.show(),this.armed=!1,this.shown=!1,this.shownBeforeBar=!1}};function cF({pointerType:e,buttons:t}){return t!==0||e===`touch`}var lF=class extends _{static get styles(){return o`
      :host {
        display: inline-block;
        box-sizing: border-box;
        width: 25px;
        height: 25px;
        border: 1px solid var(--button-darker);
        border-top: 1px solid var(--button-light);
        border-left: 1px solid var(--button-light);
        background-color: var(--button-face);
        image-rendering: pixelated;
      }

      div.wrapper {
        height: 100%;
        border: 1px solid var(--button-dark);
        border-top: 1px solid var(--button-face);
        border-left: 1px solid var(--button-face);
        box-sizing: border-box;
      }

      div.tool {
        display: inline-block;
        width: 16px;
        height: 16px;
        background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAAQCAMAAADODVF7AAAAPFBMVEUAAAAAAP8AracA//////8AAAAAAIAAAP8AgAAAgIAAracA//8R/P925P+qAADU/wDx/6/+//z///7///9MKWy9AAAABXRSTlMAAAAAAMJrBrEAAAKhSURBVFjDtZcJcsMgDEVlnJ/Fbpou979rWQRIIBKSTNV2MnXB6D+0lSgYqHwcnjQSBkB9Er8vPSO5BbNnkTbEhxhv5/ORfZh7f1qMNwHwqcD1ei0IeA0+PyG24HzGHQXFpdaYYrqsMQBxq5MAwurBBiEuHC98aZ1LS4L8YPgHAHmPYGFsl/pp+gKRf5C/02daga9g/reyARss/QMATM8AsKyn3X/VkKUui5SP1euSDcpaANW5xlGoZxqCyjmh/1wBYNs23NOfCTCA220EYPe2ApfLBRoALP09gH5NAyC/SuFpwhiDqGaHsv4IIMkM+qWLheizAOL9U9R/RAEAIwREik4AgJmqIGO9zUREQNEfACShSX/w0ekK+DSAEAB7AIDjMRDIADoCMqdFDegFwbpbGpQWHRN2Cgj9xACyfv86R82VWTXA6x8C8AGwegBBfyBQyngDQHYV2QXeB4Dx9ccDWemZXeYM4KcbXL0x0gAwB2Dfl9U/OCbDAABIAyj18G0Autr0OXIIznv3o8cZABX9KQI8BhFHaQ7gIpkBiK4nmqqvAR+nZaFMQESAIqAHq4OohwMAoPkUEH/ra28FwGeKkho7oUstoe0IpU1YAPAbDRwB67oyAa4Boy7VqLYBQPe6mSJoJn9NgQQgnynG3SjQ9fpVoyy9WgHANzKAEwOg2gXQzALy7ZMAZETMt0GyBiF1GRVAnoRc0u+cswlEJ30NJQ3gByoC1trnhVcwRpoOQDsImb3j8SCki8y90RGamgv6XbWWQAIAGgHwTWBZYhXIcwegJxitqK0BvX/GP0+T/wxNzs76hNAQvdDNABBjI90S0TgCFg0AMmS7G+26QGuglwDQywDctkn9rq25wqniY7ZUAxZF4IGgOgfA1tamxCM9f65ALLCME2qOAAAAAElFTkSuQmCC');
        background-repeat: no-repeat;
        margin: 2px;
      }

      @media (prefers-color-scheme: dark) {
        div.tool {
          background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAAQCAMAAADODVF7AAAAPFBMVEXAwMD///8AAIAAAP8AgAAAgIAAracA//8R/P925P+qAADAwMDCwsLHx8fPz8/U/wDx/6/+//z///7////+6RXUAAAAAnRSTlMAAHaTzTgAAAJxSURBVFjDpZeLesMgCEYxbe06duf933VeIyAa07J9a2dM5D8CEnDRyPEPZSBND7GZRJQuISJoU0P5X3faaF9oNinb0gOh3NH+HujvAIBcN2p7PB4aAb6/8xG8Xj/mAGxnyPg2pHQGQJw9uKHuGGLbtTSiCWTsEOVHwwMA+AQAGnx/Xr8Dfhflhctv/iwO/0TD4nQa8SgB0AwAqqzgAC738KND1oxgsrNBmA2AP17OBl0D1LrE9V8bAPR+J2DqlwTw+3sE4B4s3H273Wjg8WDPaTSoLtRHCTz7dDgqglx/cjrLjPrrpnL95wBA2X+X9G88w3sA5M4AIPM26je4n9JFwK4/Op10fmX9hUCLAHcewD1HQNS/bdxrTWDAowcgwdC8tEQAZMQPByD0ZwBVfyuLZcsAzBoQ9A8BxAAIAKL+nQD1VWAUD68DOKispf5X/TkDPqt+XzKZyqM5AFwAADEC0srbxgj0AIb58DIAWW2MHInOB/erx/Wsb/qBLZsrfpLfiqSRAS16Lm8X1wjwuOaO0Wo/QNMSYKcAu9bX3gagKCjdHtMfgsh7Uk2DOCY0AMwVE1kEZAKkDqpj/T0AdTquFEEz+VsKZABVAGt3q8Cmn7eIjACqNgAJf7ECuNyrL5sK253A7EAcAJDVdPUYdFYjxKodBwCWftEjNwKhjMoMIPxDHQF92lYANOuIukbIPDuOG6Fh49i91VQAYOiXs3cC+KP6YgYgHQJ2mlpbNq7Ws3ZxYmCWhhkAR2IsyI+nordm10LYvRmJCOj0s5Cl0dbQmv5lAG4ZgFMAwPum39nvwFo/trRyXQAsKh297hrvBlP7B7tDQGM5XMIEAAAAAElFTkSuQmCC');
        }
      }

      :host(.active),
      :host(:active:hover) {
        border: 1px solid var(--button-light);
        border-top: 1px solid var(--button-darker);
        border-left: 1px solid var(--button-darker);
        background-image: var(--selected-background);
      }

      :host(.active) div.wrapper,
      :host(:active:hover) div.wrapper {
        border: 1px solid var(--button-face);
        border-top: 1px solid var(--button-dark);
        border-left: 1px solid var(--button-dark);
      }

      :host(:active:hover) div.wrapper {
        background-color: var(--button-face);
      }

      :host(.active) div.tool {
        margin: 3px;
      }

      :host(:active:hover) div.tool {
        margin: 4px;
      }
    `}constructor(){super(),this.hint=new sF(e=>this.dispatchHelpText(e)),this.heldAfterCancel=!1,this.addEventListener(`pointerenter`,e=>this.hint.enter(this.tool?.helpText??``,this.drawingContext,this.heldAfterCancel?{pointerType:e.pointerType,buttons:0}:e)),this.addEventListener(`pointerdown`,()=>this.hint.press(this.tool?.helpText??``)),this.addEventListener(`click`,()=>this.hint.click(this.tool?.helpText??``)),this.addEventListener(`pointerleave`,()=>this.hint.leave())}tipShown(){this.hint.tipShown(this.tool?.helpText??``)}enterAfterCancel(){this.hint.enter(this.tool?.helpText??``)}releaseAfterCancel(){this.hint.leave(),this.hint.enter(this.tool?.helpText??``)}menuBarTookField(){this.hint.menuBarTookField()}dispatchHelpText(e){this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:e,bubbles:!0,composed:!0}))}render(){return h`
      <div class="wrapper">
        <div
          class="tool"
          style="${E({"background-position":this.tool?.imagePosition})}"
        ></div>
      </div>
    `}};N([y()],lF.prototype,`tool`,void 0),N([y({attribute:!1})],lF.prototype,`drawingContext`,void 0),lF=N([v(`paint-tool`)],lF);var uF=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.options=[{size:9,selectionWidth:17,width:11,height:10,path:`M5,1h1v2h2V1h1v4h1V4h1v2H9V5H6v1h1V5h1v1h1v1h2v1h-1v1H9v1H8V8h1V7H7v1H6v1h1v1H6V9H4v1H3V9h1V8H3V7h2V6H4v1H3V5h2V4h1V3H5v1H4v1H3V4h1V3H3V2h1v1h1V1z`},{size:17,selectionWidth:22,width:18,height:16,path:`M8,0h1v1h1V0h3v1h-3v1h1v1h1V2h1v2h1V3h1V1h1v1h-1v2h-1v1h3V3h1v2h-1v2h-1v1h1v1h-3V7h1V6h-1V5h-2v1h1v3h1v7h-4v-2h1v2h1v-1h1v1h1v-3h-1v-1h1v-1h-2V7H9v1h2V7h1v2h-1v1h1v1h-1v1H9v-2H7v1H6v1h1v2h2v1H7v-1H6v-2H5v1H3v1H2v-1h1v-1h1v-1H3v-1h2v1h1v-1H5V9H4V8h1v1h3V8H6V7H3v1H2V7h1V6h3V4H4V3h1V2h1v2h1v3h1V4h1V3h1v2h1V3h-1V2H9V1H8V0z`},{size:25,selectionWidth:24,width:24,height:24,path:`M14,0v1h-1V0v2h1v2h3v1h2V4h3v1h-1V4h-1v1h-1v2h1v1h2V7h1v1h-2v1h1v1h-1V9h-1v1h-1V9h1V8h-2V6h-1v1h-2v2h-2V8h-1v2h2V9h2V7h1v1h1v1h-1v2h7v1h-1v-1h-2v1h1v2h1v1h-1v-2h-1v-1h-1v-1h-1v1h-1v1h-1v1h1v1h2v2h4v1h-2v4h-1v-2h-6v-2h1v1h-1v1h3v-1h1v1h2v1h1v-3h1v-1h-5v-1h1v-1h-3v-3h-1v2h-1v1h1v1h-2v3h1v1h-1v1h1v1h-1v-1h-2v-1h1v1h1v-2h-2v-1H9v1H8v1h1v1h1v1H8v-1H3v-2H2v-4h1v1H2v2h1v2h1v1h2v-2H4v-2h1v-2h1v-1H5v-1h1v1h1v-1h1v-1h3v1h1v1H9v-1H8v1H7v1H6v2H5v1h1v1h2v-1h1v-1H8v-1h1v-1H8v-1h1v1h3v1H9v1h2v1h1v-2h1v-1h-1v-1h1v-2h1v-1h-1v1h-2v-1H9v-1H8v1H5v1H2v1H1v-1h1v-1h1v1h1V9H0V8h1v1h2V5h3V3H4V2h4v1H7v3H4v2h1v2h3V8H7V7H6v1H5V6h2v1h1v1h1v2h1V9h1V7H9V6H7V5h2V4h1V2H9V1h2v3h2V0H14z`}]}static get styles(){return o`
      ul {
        display: flex;
        justify-content: space-around;
        flex-wrap: wrap;
        list-style-type: none;
        padding: 0;
        margin: -4px 0 0 0;
      }

      li {
        margin-top: 8px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      li.selected {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      path {
        fill: currentColor;
      }
    `}render(){let{airbrushSize:e}=this.drawingContext;return h`
      <ul>
        ${this.options.map(({size:t,selectionWidth:n,width:r,height:i,path:a})=>h`
            <li
              class="${e===t?`selected`:``}"
              style="${E({width:`${n}px`})}"
              @click="${()=>this.setSize(t)}"
            >
              <svg
                style="${E({width:`${r}px`,height:`${i}px`})}"
              >
                <path d="${a}"></path>
              </svg>
            </li>
          `)}
      </ul>
    `}setSize(e){this.drawingContext.airbrushSize=e,k(this)}};N([y({type:Object})],uF.prototype,`drawingContext`,void 0),uF=N([v(`paint-tool-airbrush`)],uF);var dF=class extends _{static get styles(){return o`
      :host {
        background-color: var(--button-face);
        padding-right: 1px;
      }
    `}render(){return h`<slot></slot>`}};dF=N([v(`paint-tool-bar`)],dF);function fF(e){return e!==`touch`}var pF=class{constructor(e){this.view=e,this.shown=!1,this.blocked=!1,this.showsAtOnce=!1,this.hearing=!1,this.heldBack=!1,this.arrivedHeld=!1}move(e,t){if(e===void 0){this.leave(!1,t);return}let n=e!==this.button,r=!this.isKeptPlace(t);this.button=e,this.place=t,this.heldBack?n&&(this.arrivedHeld=!0,this.blocked=!1):n?(this.blocked=!1,this.shown||this.showsAtOnce?(this.showsAtOnce=!1,this.stopTimer(),this.show(e,t)):(r||this.waitsFor!==e||!this.timer)&&this.wait(e)):r&&!this.shown&&!this.blocked&&this.wait(e)}leave(e,t){let n=this.shown||this.showsAtOnce;this.button=void 0,this.blocked=!1,this.showsAtOnce=e&&n,e&&(this.place=t),this.hide()}drag(e){this.blocked&&e!==void 0&&(this.button=e)}key(){this.shown&&(this.showsAtOnce=!1,this.hide())}press(){this.stopTimer(),this.blocked=!0,this.showsAtOnce=!0,this.hide()}holdBack(e){if(e===this.heldBack)return;this.heldBack=e;let t=this.arrivedHeld;this.arrivedHeld=!1,e?(this.stopTimer(),this.showsAtOnce=!1,this.hide()):t&&this.button!==void 0&&this.place&&!this.blocked&&this.show(this.button,this.place)}reset(){this.stopTimer(),this.button=void 0,this.place=void 0,this.blocked=!1,this.showsAtOnce=!1,this.hide()}wait(e){this.stopTimer(),this.waitsFor=e,this.timer=setTimeout(()=>{this.timer=void 0,this.button===e&&this.place&&!this.blocked?this.show(e,this.place):this.hear(!1)},640),this.hear(!0)}isKeptPlace(e){return this.place?.x===e.x&&this.place.y===e.y}show(e,t){this.shown=!0,this.hear(!0),this.view.show(e,t)}hide(){this.shown&&(this.shown=!1,this.view.hide()),this.timer===void 0&&this.hear(!1)}hear(e){e!==this.hearing&&(this.hearing=e,this.view.hearPage(e))}stopTimer(){this.timer!==void 0&&(clearTimeout(this.timer),this.timer=void 0),this.waitsFor=void 0}};function mF(e){return{x:Math.floor(e.clientX),y:Math.floor(e.clientY)}}var hF=class extends _{constructor(){super(),this.drawingContext=M,this.toolTips=new pF({show:(e,t)=>{this.toolTip={text:e.tooltip,hotSpot:t},this.getButton(e)?.tipShown()},hide:()=>this.toolTip=void 0,hearPage:e=>this.hearPage(e)}),this.app=null,this.onMenuBarActive=e=>{let[t]=e.composedPath();if(S(t)===this.app){for(let e of this.getButtons())e.menuBarTookField();this.toolTips.holdBack(e.detail)}},this.cancelledOver=!1,this.onHeldPressCancel=e=>{let[t]=e.composedPath();if(S(t)!==this.app)return;let{x:n,y:r}=e.detail,i=this.getToolAt(n,r);i&&(this.setCancelledOver(!0),this.getButton(i)?.enterAfterCancel(),this.toolTips.move(i,{x:Math.floor(n),y:Math.floor(r)}))},this.pressedHere=!1,this.onPagePointerDown=e=>{this.pressedHere=e.composedPath().includes(this)},this.onPagePointerUp=e=>{let t=this.pressedHere;if(this.pressedHere=!1,this.cancelledOver&&e.buttons===0){this.setCancelledOver(!1),this.toolTips.leave(!1,mF(e));let t=this.getToolAt(e.clientX,e.clientY);t&&this.getButton(t)?.releaseAfterCancel();return}if(t||e.button!==0||e.buttons!==0||!fF(e.pointerType))return;let n=this.getToolAt(e.clientX,e.clientY);n&&this.toolTips.move(n,mF(e))},this.onKeyDown=()=>this.toolTips.key(),this.onResize=()=>this.toolTips.reset(),this.onScroll=e=>{this.isMovedBy(e.target)&&this.toolTips.reset()},this.scrollTargets=[],this.addEventListener(`pointermove`,e=>this.onPointerMove(e)),this.addEventListener(`pointerleave`,e=>this.toolTips.leave(!1,mF(e))),this.addEventListener(`pointerdown`,e=>this.onPointerDown(e),{capture:!0}),this.addEventListener(`contextmenu`,e=>e.preventDefault())}connectedCallback(){super.connectedCallback();let e={capture:!0};this.stopHearingPresses?.(),this.stopHearingPresses=g1(this,`pointerdown`,this.onPagePointerDown),window.addEventListener(`pointerup`,this.onPagePointerUp,e),this.app=S(this),this.app?.addEventListener(`menu-bar-active`,this.onMenuBarActive),this.app?.addEventListener(`held-press-cancel`,this.onHeldPressCancel);let t=this.app?.shadowRoot?.querySelector(`paint-menu-bar`);this.toolTips.holdBack(!!t?.active)}getButtons(){return[...this.renderRoot.querySelectorAll(`paint-tool`)]}setCancelledOver(e){this.cancelledOver=e;for(let t of this.getButtons())t.heldAfterCancel=e}static get styles(){return o`
      :host {
        display: flex;
        flex-flow: row wrap;
        align-content: flex-start;
        justify-content: center;
      }

      paint-inset-container {
        width: 41px;
        height: 66px;
        margin-top: 3px;
        display: block;
      }

      paint-inset-container * {
        height: 100%;
      }

      paint-tool.unavailable {
        filter: saturate(0%) opacity(50%);
        pointer-events: none;
      }

      /*
       * Measured in Windows 95 Paint: the tool tip has a black frame of one
       * pixel and the background ffffe1, the text is black in the dialogs'
       * font, and there is no shadow. With that font, the tip is 17 pixels
       * high, the text's ink begins 5 pixels right of the frame's left
       * column and 4 rows below its top row, and 4 pixels lie between the
       * last ink column and the right frame column. The space around the
       * text gives that with the main page's font, whose line is 12 pixels
       * high; another font makes the tip as large as its text needs (the
       * application's own). The text keeps its own line height, direction,
       * writing mode and wrapping whatever the page sets.
       */
      .tool-tip {
        position: fixed;
        z-index: calc(var(--z-index-dialog) + 1);
        padding: 2px 2px 1px 4px;
        border: 1px solid black;
        background-color: rgb(255 255 225);
        color: black;
        line-height: normal;
        white-space: nowrap;
        direction: ltr;
        writing-mode: horizontal-tb;
        text-align: left;
        pointer-events: none;
      }
    `}render(){return h`
      ${l1.map(e=>h` <paint-tool
            .tool=${e}
            .drawingContext=${this.drawingContext}
            role="button"
            aria-label="${e.tooltip}"
            class="${this.drawingContext?.tool===e?`active`:``} ${e.instance?``:`unavailable`}"
            @click="${()=>this.selectTool(e)}"
          ></paint-tool>`)}
      <paint-inset-container corners="none">
        ${this.getToolHtml(this.drawingContext.tool)}
      </paint-inset-container>
      <div class="tool-tip" aria-hidden="true" ?hidden="${!this.toolTip}">
        ${this.toolTip?.text}
      </div>
    `}disconnectedCallback(){super.disconnectedCallback();let e={capture:!0};this.stopHearingPresses?.(),this.stopHearingPresses=void 0,window.removeEventListener(`pointerup`,this.onPagePointerUp,e),this.app?.removeEventListener(`menu-bar-active`,this.onMenuBarActive),this.app?.removeEventListener(`held-press-cancel`,this.onHeldPressCancel),this.app=null,this.toolTips.reset()}updated(){let e=this.renderRoot.querySelector(`.tool-tip`);e&&this.toolTip&&this.placeToolTip(e,this.toolTip.hotSpot)}placeToolTip(e,t){let n=(t,n)=>{e.style.left=`${t}px`,e.style.top=`${n}px`};n(0,0);let r=e.getBoundingClientRect();n(100,100);let i=e.getBoundingClientRect(),a=(i.left-r.left)/100||1,o=(i.top-r.top)/100||1,s=function(e,t,n){let r=Math.round(t.width),i=Math.round(t.height),a=Math.min(e.x,n.right-r),o=e.y+23;return o+i>n.bottom&&(o=e.y-28),{x:Math.floor(Math.max(a,n.left)),y:Math.floor(Math.max(o,n.top))}}(t,r,this.getToolTipBounds());n((s.x-r.left)/a,(s.y-r.top)/o)}onPointerDown(e){e.button!==2&&this.toolTips.press()}getButton(e){return this.getButtons().find(t=>t.tool===e)}getToolAt(e,t){let n=this.renderRoot instanceof ShadowRoot?this.renderRoot.elementFromPoint(e,t):null;return n instanceof lF&&n.parentNode===this.renderRoot?n.tool:void 0}onPointerMove(e){if(!fF(e.pointerType))return;let t=e.composedPath(),n=t.find(e=>e instanceof lF);if(e.buttons!==0&&!this.cancelledOver)this.pressedHere&&this.toolTips.drag(n?.tool);else if(n)this.toolTips.move(n.tool,mF(e));else{let n=this.renderRoot.querySelector(`paint-inset-container`);this.toolTips.leave(!!n&&t.includes(n),mF(e))}}isMovedBy(e){if(e instanceof Document)return!0;let t=[this,...this.getShadowRoots().map(e=>e.host)];return e instanceof Element&&t.some(t=>e.contains(t))}hearPage(e){let t=this.ownerDocument.defaultView,n=this.scrollTargets.length>0;if(!t||e===n)return;let r={capture:!0};e&&(this.scrollTargets=[t,...this.getShadowRoots()]);let i=e?`addEventListener`:`removeEventListener`;t[i](`keydown`,this.onKeyDown,r),t[i](`resize`,this.onResize,r);for(let e of this.scrollTargets)e[i](`scroll`,this.onScroll,r);e||(this.scrollTargets=[])}getToolTipBounds(){let e=this.ownerDocument.documentElement,t={left:0,top:0,right:e.clientWidth,bottom:e.clientHeight},n=this.getApp();if(n){let e=n.getBoundingClientRect();t.left=Math.max(t.left,e.left),t.top=Math.max(t.top,e.top),t.right=Math.min(t.right,e.right),t.bottom=Math.min(t.bottom,e.bottom)}return t}getApp(){return this.getShadowRoots().find(e=>e.host.localName===`paint-app`)?.host}getShadowRoots(){let e=[],t=this.getRootNode();for(;t instanceof ShadowRoot;)e.push(t),t=t.host.getRootNode();return e}selectTool(e){(e!==n1||this.drawingContext.magnifierSize===1)&&(this.drawingContext.text.active=!1,cg(this.drawingContext),u1(this.drawingContext.tool)&&(this.drawingContext.previousEditingTool=this.drawingContext.tool),this.drawingContext.tool===e&&[w_,T_].includes(e)?this.drawingContext.tool=this.drawingContext.previousEditingTool:this.drawingContext.tool=e,k(this))}getToolHtml(e){return w_===e?h` <paint-tool-color-preview
        .drawingContext="${this.drawingContext}"
      ></paint-tool-color-preview>`:[r1,i1].includes(e)?h` <paint-tool-line-width
        .drawingContext="${this.drawingContext}"
      ></paint-tool-line-width>`:[a1,s1,o1,c1].includes(e)?h` <paint-tool-fill-style
        .drawingContext="${this.drawingContext}"
      ></paint-tool-fill-style>`:[b_,x_,n1].includes(e)?h` <paint-tool-draw-opaque
        .drawingContext="${this.drawingContext}"
      ></paint-tool-draw-opaque>`:S_===e?h` <paint-tool-eraser-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-eraser-size>`:e1===e?h` <paint-tool-brush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-brush>`:t1===e?h` <paint-tool-airbrush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-airbrush>`:T_===e?h` <paint-tool-magnifier-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-magnifier-size>`:``}};N([y()],hF.prototype,`drawingContext`,void 0),N([y({attribute:!1})],hF.prototype,`tool`,void 0),N([b()],hF.prototype,`toolTip`,void 0),hF=N([v(`paint-tool-box`)],hF);var gF=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.brushConfigs=[{type:`circle`,sizes:[{value:7,path:`M3,0h3v1h1v1h1v3H7v1H6v1H3V6H2V5H1V2h1V1h1z`},{value:4,path:`M3,2h2v1h1v2H5v1H3V5H2V3h1z`},{value:1,path:`M4,3h1v1h-1z`}]},{type:`square`,sizes:[{value:8,path:`M0,0H8V8H0z`},{value:5,path:`M2,1H7V6H2z`},{value:2,path:`M3,3H5V5H3z`}]},{type:`forward-diagonal`,sizes:[{value:8,path:`M8,0H7v1H6v1H5v1H4v1H3v1H2v1H1v1H0v1h1V7h1V6h1V5h1V4h1V3h1V2h1V1h1V0z`},{value:5,path:`M7,1H6v1H5v1H4v1H3v1H2v1h1V5h1V4h1V3h1V2h1z`},{value:2,path:`M3,5H4V4H5V3H4V4H3z`}]},{type:`backward-diagonal`,sizes:[{value:8,path:`M0,0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H7V7H6V6H5V5H4V4H3V3H2V2H1V1H0V0z`},{value:5,path:`M2,1h1v1h1v1h1v1h1v1h1v1H6V5H5V4H4V3H3V2H2z`},{value:2,path:`M3,3h1v1h1v1H4V4H3z`}]}]}static get styles(){return o`
      :host {
        display: grid;
        grid-template-columns: repeat(3, 12px);
        grid-template-rows: repeat(4, 12px);
        grid-gap: 4px 1px;
        padding: 2px 0;
        position: relative;
      }

      .selection {
        width: 5px;
        height: 12px;
        margin-left: 4px;
      }

      div.selected {
        color: var(--highlight-text);
      }

      svg {
        margin: 2px;
        width: 8px;
        height: 8px;
        position: absolute;
      }

      path {
        fill: currentColor;
      }

      .selected .selection {
        background-color: var(--highlight);
      }
    `}render(){return h`${this.brushConfigs.map(({type:e,sizes:t})=>t.map(({value:t,path:n})=>h`<div
            @click=${()=>this.onSelect(e,t)}
            class="${this.drawingContext.brush.size===t&&this.drawingContext.brush.type===e?`selected`:``}"
          ><svg viewBox="0 0 8 8"><path d="${n}"></svg>
          <div class="selection"></div>
        </div>`))}`}onSelect(e,t){this.drawingContext.brush.type=e,this.drawingContext.brush.size=t,k(this)}};N([y()],gF.prototype,`drawingContext`,void 0),gF=N([v(`paint-tool-brush`)],gF);var _F=class extends _{constructor(...e){super(...e),this.drawingContext=M}static get styles(){return o`
      :host {
        display: block;
      }
    `}render(){this.style.backgroundColor=this.drawingContext?.previewColor??`transparent`}};N([y()],_F.prototype,`drawingContext`,void 0),_F=N([v(`paint-tool-color-preview`)],_F);var vF=class extends _{constructor(...e){super(...e),this.drawingContext=M}static get styles(){return o`
      ul {
        list-style-type: none;
        margin: 0;
        padding: 1px 0;
      }

      li {
        box-sizing: border-box;
        height: 29px;
        padding: 3px 2px;
        margin-bottom: 3px;
      }

      li.selected {
        background-color: var(--highlight);
      }

      /* The second picture lies one pixel further left than the first. */
      li.transparent {
        padding-left: 1px;
      }

      svg {
        display: block;
        width: 35px;
        height: 23px;
        shape-rendering: crispEdges;
      }
    `}render(){return h`
      <ul>
        <li
          class="${this.getClasses(!0)}"
          @click="${()=>this.selectValue(!0)}"
        >
          <svg viewBox="0 0 35 23" aria-hidden="true">
            <path
              fill="#000000"
              d="M0,0h28v1H0zM0,1h1v21H0zM27,1h1v2H27zM18,3h2v1H18zM21,3h2v1H21zM24,3h2v1H24zM27,3h2v1H27zM30,3h2v1H30zM33,3h2v1H33zM17,4h1v2H17zM34,4h1v1H34zM11,5h1v7H11zM30,6h1v7H30zM34,6h1v2H34zM17,7h1v2H17zM34,9h1v2H34zM17,10h1v2H17zM16,12h1v1H16zM34,12h1v2H34zM17,13h1v2H17zM29,13h1v1H29zM28,14h1v1H28zM21,15h7v1H21zM34,15h1v2H34zM17,16h1v2H17zM6,17h4v1H6zM16,18h1v1H16zM19,18h1v1H19zM21,18h2v1H21zM24,18h2v1H24zM27,18h2v1H27zM30,18h2v1H30zM33,18h2v1H33zM17,19h2v1H17zM27,19h1v3H27zM13,20h4v1H13zM0,22h28v1H0z"
            />
            <path
              fill="#008000"
              d="M24,5h6v1H24zM23,6h6v1H23zM22,7h6v1H22zM29,7h1v1H29zM21,8h1v7H21zM28,8h2v5H28zM28,13h1v1H28z"
            />
            <path
              fill="#808000"
              d="M20,18h1v1H20zM19,19h4v1H19zM18,20h3v1H18z"
            />
            <path
              fill="#000080"
              d="M6,3h4v1H6zM5,4h1v1H5zM10,4h1v1H10zM4,5h1v11H4zM10,7h1v7H10zM5,16h5v1H5z"
            />
            <path
              fill="#c0c0c0"
              d="M5,3h1v1H5zM4,4h1v1H4zM5,5h1v1H5zM5,6h2v1H5zM10,6h1v1H10zM29,6h1v1H29zM5,7h1v8H5zM7,7h3v1H7zM28,7h1v1H28zM13,12h1v1H13zM12,13h1v1H12zM11,14h1v4H11zM4,16h1v1H4zM5,17h1v1H5zM12,18h1v1H12zM21,20h1v1H21z"
            />
            <path
              fill="#808080"
              d="M10,3h1v1H10zM11,4h1v1H11zM30,5h1v1H30zM31,12h3v1H31zM30,13h4v1H30zM29,14h4v1H29zM28,15h4v1H28zM10,18h1v1H10zM12,20h1v1H12zM17,20h1v1H17z"
            />
            <path
              fill="#ff0000"
              d="M15,12h1v1H15zM14,13h3v1H14zM13,14h4v1H13zM13,15h5v1H13zM13,16h4v2H13zM14,18h2v1H14z"
            />
            <path fill="#00ff00" d="M23,9h5v6H23z" />
            <path
              fill="#ffff00"
              d="M1,1h26v2H1zM1,3h4v1H1zM11,3h7v1H11zM20,3h1v1H20zM23,3h1v1H23zM26,3h1v1H26zM1,4h3v13H1zM12,4h5v2H12zM12,6h6v1H12zM12,7h5v2H12zM12,9h6v1H12zM12,10h5v1H12zM12,11h1v1H12zM1,17h4v1H1zM1,18h9v1H1zM23,18h1v1H23zM26,18h1v1H26zM1,19h10v1H1zM23,19h4v1H23zM1,20h11v1H1zM22,20h5v1H22zM1,21h26v1H1z"
            />
            <path
              fill="#0000ff"
              d="M6,4h4v1H6zM6,5h5v1H6zM7,6h3v1H7zM7,8h3v8H7zM5,15h1v1H5z"
            />
            <path
              fill="#ff00ff"
              d="M14,12h1v1H14zM13,13h1v1H13zM12,14h1v4H12zM13,18h1v1H13z"
            />
            <path
              fill="#ffffff"
              d="M18,4h16v1H18zM18,5h6v1H18zM31,5h3v7H31zM18,6h5v1H18zM6,7h1v9H6zM18,7h4v1H18zM18,8h3v8H18zM22,8h6v1H22zM22,9h1v6H22zM33,14h1v1H33zM32,15h2v1H32zM18,16h16v2H18z"
            />
          </svg>
        </li>
        <li
          class="${this.getClasses(!1)}"
          @click="${()=>this.selectValue(!1)}"
        >
          <svg viewBox="0 0 35 23" aria-hidden="true">
            <path
              fill="#000000"
              d="M0,0h28v1H0zM0,1h1v21H0zM27,1h1v2H27zM18,3h2v1H18zM21,3h2v1H21zM24,3h2v1H24zM27,3h2v1H27zM30,3h2v1H30zM33,3h2v1H33zM17,4h1v2H17zM27,4h1v1H27zM34,4h1v1H34zM11,5h1v7H11zM30,6h1v7H30zM34,6h1v2H34zM17,7h1v2H17zM34,9h1v2H34zM17,10h1v2H17zM16,12h1v1H16zM34,12h1v2H34zM17,13h1v2H17zM29,13h1v1H29zM19,14h1v5H19zM28,14h1v1H28zM21,15h7v1H21zM34,15h1v2H34zM17,16h1v2H17zM27,16h1v2H27zM6,17h4v1H6zM16,18h1v1H16zM21,18h2v1H21zM24,18h2v1H24zM27,18h2v1H27zM30,18h2v1H30zM33,18h2v1H33zM17,19h2v1H17zM27,19h1v3H27zM13,20h4v1H13zM0,22h28v1H0z"
            />
            <path
              fill="#008000"
              d="M24,5h6v1H24zM23,6h6v1H23zM22,7h6v1H22zM29,7h1v1H29zM21,8h1v4H21zM28,8h2v5H28zM21,12h2v1H21zM21,13h1v2H21zM28,13h1v1H28z"
            />
            <path
              fill="#808000"
              d="M20,16h1v1H20zM20,17h3v1H20zM20,18h1v1H20zM19,19h4v1H19zM18,20h3v1H18z"
            />
            <path
              fill="#000080"
              d="M6,3h4v1H6zM5,4h1v1H5zM10,4h1v1H10zM4,5h1v11H4zM10,7h1v7H10zM5,16h5v1H5z"
            />
            <path
              fill="#c0c0c0"
              d="M5,3h1v1H5zM4,4h1v1H4zM5,5h1v1H5zM5,6h2v1H5zM10,6h1v1H10zM29,6h1v1H29zM5,7h1v8H5zM7,7h3v1H7zM28,7h1v1H28zM13,12h1v1H13zM12,13h1v1H12zM11,14h1v4H11zM4,16h1v1H4zM21,16h1v1H21zM5,17h1v1H5zM12,18h1v1H12zM21,20h1v1H21z"
            />
            <path
              fill="#808080"
              d="M10,3h1v1H10zM11,4h1v1H11zM30,5h1v1H30zM19,13h1v1H19zM10,18h1v1H10zM12,20h1v1H12zM17,20h1v1H17z"
            />
            <path
              fill="#ff0000"
              d="M15,12h1v1H15zM14,13h3v1H14zM13,14h4v1H13zM13,15h5v1H13zM13,16h4v2H13zM14,18h2v1H14z"
            />
            <path fill="#00ff00" d="M23,9h5v6H23z" />
            <path
              fill="#ffff00"
              d="M1,1h26v2H1zM1,3h4v1H1zM11,3h7v1H11zM20,3h1v1H20zM23,3h1v1H23zM26,3h1v1H26zM1,4h3v13H1zM12,4h5v2H12zM18,4h9v1H18zM18,5h6v1H18zM12,6h11v1H12zM12,7h5v2H12zM18,7h4v1H18zM18,8h3v1H18zM12,9h9v1H12zM12,10h5v1H12zM18,10h3v2H18zM12,11h1v1H12zM19,12h2v1H19zM20,13h1v3H20zM22,16h5v1H22zM1,17h4v1H1zM23,17h4v1H23zM1,18h9v1H1zM23,18h1v1H23zM26,18h1v1H26zM1,19h10v1H1zM23,19h4v1H23zM1,20h11v1H1zM22,20h5v1H22zM1,21h26v1H1z"
            />
            <path
              fill="#0000ff"
              d="M6,4h4v1H6zM6,5h5v1H6zM7,6h3v1H7zM7,8h3v8H7zM5,15h1v1H5z"
            />
            <path
              fill="#ff00ff"
              d="M14,12h1v1H14zM13,13h1v1H13zM12,14h1v4H12zM13,18h1v1H13z"
            />
            <path
              fill="#ffffff"
              d="M6,7h1v9H6zM22,8h6v1H22zM22,9h1v3H22zM22,13h1v2H22z"
            />
          </svg>
        </li>
      </ul>
    `}getClasses(e){return[...e===this.drawingContext.drawOpaque?[`selected`]:[],...e?[`opaque`]:[`transparent`]].join(` `)}selectValue(e){xm(this.drawingContext,e),k(this)}};N([y()],vF.prototype,`drawingContext`,void 0),vF=N([v(`paint-tool-draw-opaque`)],vF);var yF=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.eraserSizes=[4,6,8,10]}static get styles(){return o`
      ul {
        list-style-type: none;
        margin: 0;
        padding: 1px;
      }

      li {
        margin-bottom: 2px;
      }

      li .selection-wrapper {
        box-sizing: border-box;
        width: 14px;
        height: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: auto;
      }

      li.selected .selection-wrapper {
        background-color: var(--highlight);
      }

      li div.size {
        background-color: var(--button-text);
      }

      li.selected div.size {
        background-color: var(--highlight-text);
      }
    `}render(){return h`
      <ul>
        ${this.eraserSizes.map(e=>h`
            <li
              class="${e===this.drawingContext.eraserSize?`selected`:``}"
              @click="${()=>this.selectSize(e)}"
            >
              <div class="selection-wrapper">
                <div
                  class="size"
                  style="${E(this.getStyle(e))}"
                ></div>
              </div>
            </li>
          `)}
      </ul>
    `}getStyle(e){return{width:`${e}px`,height:`${e}px`}}selectSize(e){this.drawingContext.eraserSize=e,k(this)}};N([y()],yF.prototype,`drawingContext`,void 0),yF=N([v(`paint-tool-eraser-size`)],yF);var bF=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.fillStyles=[{stroke:!0,fill:!1},{stroke:!0,fill:!0},{stroke:!1,fill:!0}]}static get styles(){return o`
      ul {
        list-style-type: none;
        margin: 0;
        padding: 3px 2px;
      }

      li {
        height: 18px;
        width: 35px;
        margin-bottom: 2px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      li.selected {
        background-color: var(--highlight);
      }

      li .item {
        width: 27px;
        height: 10px;
        box-sizing: border-box;
      }

      li .item.stroke {
        border: 1px solid var(--button-text);
      }

      li.selected .item.stroke {
        border-color: var(--highlight-text);
      }

      li .item.fill {
        background-color: var(--button-dark);
      }
    `}render(){return h`
      <ul>
        ${this.fillStyles.map(e=>h`
            <li
              class="${this.isSelected(e)?`selected`:``}"
              @click="${()=>this.onSelect(e)}"
            >
              <div class="item ${this.getClasses(e)}"></div>
            </li>
          `)}
      </ul>
    `}isSelected({stroke:e,fill:t}){return e===this.drawingContext.fillStyle.stroke&&t===this.drawingContext.fillStyle.fill}getClasses({stroke:e,fill:t}){return[...e?[`stroke`]:[],...t?[`fill`]:[]].join(` `)}onSelect(e){this.drawingContext.fillStyle=e,k(this)}};N([y()],bF.prototype,`drawingContext`,void 0),bF=N([v(`paint-tool-fill-style`)],bF);var xF=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.lineWidths=[1,2,3,4,5]}static get styles(){return o`
      ul {
        list-style-type: none;
        margin: 0;
        padding: 1px 2px;
      }

      li {
        margin-top: 2px;
        display: flex;
        justify-content: center;
        align-items: center;
        height: 10px;
        box-sizing: border-box;
      }

      li:nth-child(odd) {
        padding-bottom: 1px;
      }

      li div {
        width: 27px;
        background-color: var(--button-text);
      }

      li.selected {
        background-color: var(--highlight);
      }

      li.selected div {
        background-color: var(--highlight-text);
      }
    `}render(){return h`
      <ul>
        ${this.lineWidths.map(e=>h` <li
              @click="${()=>this.onUpdateWidth(e)}"
              class="${this.drawingContext.lineWidth===e?`selected`:``}"
            >
              <div style="${E({height:`${e}px`})}"></div>
            </li>`)}
      </ul>
    `}onUpdateWidth(e){this.drawingContext.lineWidth=e,k(this)}};N([y()],xF.prototype,`drawingContext`,void 0),xF=N([v(`paint-tool-line-width`)],xF);var SF=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.selectedMagnifierSize=0,this.selections=[{path:`M3,0H4V9H3V2H1V1H3zM7,3V5H8V7H7V9H8V7h2V9h1V7H10V5h1V3H10V5H8V3zM19,5h1V6H19z`,magnifierSize:1},{path:`M0,1H1V0H4V1H5V4H4V5H3V6H2V7H1V8H5V9H0V7H1V6H2V5H3V4H4V1H1V2H0zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zM18,4h2V6H18z`,magnifierSize:2},{path:`M1,0h3v1h1v1H4V1H1v3h3v1h1v3H4v1H1V8h3V5H1v3H0V1h1zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zM16,2h6V8H16z`,magnifierSize:6},{path:`M1,0h3v1h1v3H4v1h1v3H4v1H1V8h3V5H1v3H0V5h1V4h3V1H1v3H0V1h1zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zm9-2h8V9H15z`,magnifierSize:8}]}static get styles(){return o`
      ul {
        list-style-type: none;
        margin: 0;
        padding: 2px 0 0;
      }

      li {
        margin: 0 0 3px;
        padding: 2px 0;
        display: flex;
        justify-content: center;
        align-items: center;
        height: 13px;
        box-sizing: border-box;
      }

      li.selected {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      svg {
        width: 23px;
        height: 9px;
      }

      svg path {
        fill: currentColor;
      }
    `}connectedCallback(){super.connectedCallback(),this.selectedMagnifierSize=this.drawingContext.magnifierSize}render(){return h` <ul>
      ${this.selections.map(e=>h`<li
            @mousedown="${()=>this.onUpdateMagnifierSize(e.magnifierSize)}"
            class="${this.selectedMagnifierSize===e.magnifierSize?`selected`:``}"
          >
            <svg viewBox="0 0 23 9"><path d="${e.path}" /></svg>
          </li>`)}
    </ul>`}onUpdateMagnifierSize(e){h_(this.drawingContext,e),this.drawingContext.tool=this.drawingContext.previousEditingTool,k(this)}};N([y()],SF.prototype,`drawingContext`,void 0),SF=N([v(`paint-tool-magnifier-size`)],SF),document.querySelector(`paint-app`)?.addEventListener(`titlechange`,e=>document.title=`${e.detail.title} - Paint`),document.fonts.forEach(e=>{e.load().catch(()=>void 0)}),`serviceWorker`in navigator&&window.addEventListener(`load`,()=>navigator.serviceWorker.register(`/sw.js`));var CF=`paint-share-target`;async function wF(e){try{let t=await e.slice(0,12).arrayBuffer();return h9(new Uint8Array(t))!==void 0}catch{return!1}}function TF(e){return e.name===``?new File([e],d1,{type:e.type}):e}async function EF(e){let t=e.getAll(`image`).filter(e=>typeof e!=`string`);return t[(await Promise.all(t.map(e=>wF(e)))).indexOf(!0)]??t[0]}async function eI(e){let t=await e.match(`/share-target`,{cacheName:CF});if(await e.delete(CF),t)try{let e=await EF(await t.formData());return e&&TF(e)}catch{}}var tI=document.querySelector(`paint-app`);tI&&function(e,t,n){let{location:r,history:i,caches:a}=t;if(r.hash!==`#share-target`||!a)return;i.replaceState(i.state,``,r.pathname+r.search);let o=eI(a).catch(()=>void 0);e.addEventListener(`canvas-ready`,async()=>{let t=await o;t&&e.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e=>n(t,e).catch(()=>void 0)}))},{once:!0})}(tI,{location,history,caches:`caches`in window?caches:void 0},async(e,t)=>{await lS(e,void 0,t)});