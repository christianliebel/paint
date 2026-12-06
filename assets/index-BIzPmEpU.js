(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=new WeakMap,i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce(((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1]),e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map((e=>e instanceof CSSStyleSheet?e:e.styleSheet));else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:f,getOwnPropertySymbols:p,getPrototypeOf:ee}=Object,te=globalThis,m=te.trustedTypes,ne=m?m.emptyScript:``,re=te.reactiveElementPolyfillSupport,ie=(e,t)=>e,ae={toAttribute(e,t){switch(t){case Boolean:e=e?ne:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},oe=(e,t)=>!l(e,t),se={attribute:!0,type:String,converter:ae,reflect:!1,useDefault:!1,hasChanged:oe};Symbol.metadata??=Symbol(`metadata`),te.litPropertyMetadata??=new WeakMap;var h=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=se){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??se}static _$Ei(){if(this.hasOwnProperty(ie(`elementProperties`)))return;let e=ee(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(ie(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ie(`properties`))){let e=this.properties,t=[...f(e),...p(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise((e=>this.enableUpdating=e)),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach((e=>e(this)))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach((e=>e.hostConnected?.()))}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach((e=>e.hostDisconnected?.()))}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?ae:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?ae:e.converter;this._$Em=r,this[r]=i.fromAttribute(t,e.type)??this._$Ej?.get(r)??null,this._$Em=null}}requestUpdate(e,t,n){if(e!==void 0){let r=this.constructor,i=this[e];if(n??=r.getPropertyOptions(e),!((n.hasChanged??oe)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach((e=>e.hostUpdate?.())),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach((e=>e.hostUpdated?.())),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach((e=>this._$ET(e,this[e]))),this._$EM()}updated(e){}firstUpdated(e){}};h.elementStyles=[],h.shadowRootOptions={mode:`open`},h[ie(`elementProperties`)]=new Map,h[ie(`finalized`)]=new Map,re?.({ReactiveElement:h}),(te.reactiveElementVersions??=[]).push(`2.1.0`);var ce=globalThis,le=ce.trustedTypes,ue=le?le.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,de=`$lit$`,g=`lit$${Math.random().toFixed(9).slice(2)}$`,fe=`?`+g,pe=`<${fe}>`,_=document,me=()=>_.createComment(``),he=e=>e===null||typeof e!=`object`&&typeof e!=`function`,ge=Array.isArray,_e=e=>ge(e)||typeof e?.[Symbol.iterator]==`function`,ve=`[ 	
\f\r]`,ye=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,be=/-->/g,xe=/>/g,v=RegExp(`>|${ve}(?:([^\\s"'>=/]+)(${ve}*=${ve}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),Se=/'/g,Ce=/"/g,we=/^(?:script|style|textarea|title)$/i,y=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),b=Symbol.for(`lit-noChange`),x=Symbol.for(`lit-nothing`),Te=new WeakMap,S=_.createTreeWalker(_,129);function Ee(e,t){if(!ge(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return ue===void 0?t:ue.createHTML(t)}var De=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=ye;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===ye?c[1]===`!--`?o=be:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=v):(we.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=v):o=xe:o===v?c[0]===`>`?(o=i??ye,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?v:c[3]===`"`?Ce:Se):o===Ce||o===Se?o=v:o===be||o===xe?o=ye:(o=v,i=void 0);let d=o===v&&e[t+1].startsWith(`/>`)?` `:``;a+=o===ye?n+pe:l>=0?(r.push(s),n.slice(0,l)+de+n.slice(l)+g+d):n+g+(l===-2?t:d)}return[Ee(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},Oe=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=De(t,n);if(this.el=e.createElement(l,r),S.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=S.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(de)){let t=u[o++],n=i.getAttribute(e).split(g),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?Ne:r[1]===`?`?Pe:r[1]===`@`?Fe:Me}),i.removeAttribute(e)}else e.startsWith(g)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(we.test(i.tagName)){let e=i.textContent.split(g),t=e.length-1;if(t>0){i.textContent=le?le.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],me()),S.nextNode(),c.push({type:2,index:++a});i.append(e[t],me())}}}else if(i.nodeType===8){if(i.data===fe)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(g,e+1))!==-1;)c.push({type:7,index:a}),e+=g.length-1}}a++}}static createElement(e,t){let n=_.createElement(`template`);return n.innerHTML=e,n}};function ke(e,t,n=e,r){if(t===b)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=he(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=ke(e,i._$AS(e,t.values),i,r)),t}var Ae=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??_).importNode(t,!0);S.currentNode=r;let i=S.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new je(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new Ie(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=S.nextNode(),a++)}return S.currentNode=_,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},je=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=x,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=ke(this,e,t),he(e)?e===x||e==null||e===``?(this._$AH!==x&&this._$AR(),this._$AH=x):e!==this._$AH&&e!==b&&this._(e):e._$litType$===void 0?e.nodeType===void 0?_e(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==x&&he(this._$AH)?this._$AA.nextSibling.data=e:this.T(_.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=Oe.createElement(Ee(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new Ae(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=Te.get(e.strings);return t===void 0&&Te.set(e.strings,t=new Oe(e)),t}k(t){ge(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(me()),this.O(me()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e&&e!==this._$AB;){let t=e.nextSibling;e.remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},Me=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=x,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=x}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=ke(this,e,t,0),a=!he(e)||e!==this._$AH&&e!==b,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=ke(this,r[n+o],t,o),s===b&&(s=this._$AH[o]),a||=!he(s)||s!==this._$AH[o],s===x?e=x:e!==x&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===x?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},Ne=class extends Me{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===x?void 0:e}},Pe=class extends Me{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==x)}},Fe=class extends Me{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=ke(this,e,t,0)??x)===b)return;let n=this._$AH,r=e===x&&n!==x||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==x&&(n===x||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Ie=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){ke(this,e)}};(0,ce.litHtmlPolyfillSupport)?.(Oe,je),(ce.litHtmlVersions??=[]).push(`3.3.0`);var Le=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new je(t.insertBefore(me(),e),e,void 0,n??{})}return i._$AI(e),i},Re=globalThis,C=class extends h{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Le(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return b}};C._$litElement$=!0,C.finalized=!0,Re.litElementHydrateSupport?.({LitElement:C}),(0,Re.litElementPolyfillSupport)?.({LitElement:C}),(Re.litElementVersions??=[]).push(`4.2.0`);var w=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer((()=>{customElements.define(e,t)}))},ze={attribute:!0,type:String,converter:ae,reflect:!1,hasChanged:oe},Be=(e=ze,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e)}}throw Error(`Unsupported decorator location: `+r)};function T(e){return(t,n)=>typeof n==`object`?Be(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}function E(e){return T({...e,state:!0,attribute:!1})}var Ve=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n);function He(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return Ve(n,r,{get(){let n=e.call(this);return n===void 0&&(n=a(this),(n!==null||this.hasUpdated)&&t.call(this,n)),n}})}return Ve(n,r,{get(){return a(this)}})}}function D(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var Ue=class extends C{static get styles(){return o`
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
      }

      .content {
        margin: 11px;
        display: grid;
        grid-template-columns: 67px 253px;
      }

      .info {
        margin-top: 6px;
      }

      .storage {
        display: grid;
        grid-template-columns: auto auto;
        grid-template-rows: auto auto;
      }

      paint-button {
        margin-right: 1px;
        float: right;
      }

      a {
        color: var(--button-text);
      }
    `}async firstUpdated(e){if(super.firstUpdated(e),`storage`in navigator){let{usage:e,quota:t}=await navigator.storage.estimate();this.totalFreeMemory=t,this.freeMemoryPercentage=100-(e??1)/(t??1)*100}}render(){return y`
      <paint-window caption="About Paint" close>
        <div class="content">
          <img src="assets/icon.png" width="32" height="32" alt="" />
          <div class="info">
            Paint<br />
            <a
              href="https://github.com/christianliebel/paint"
              target="_blank"
              rel="noopener noreferrer"
              >https://github.com/christianliebel/paint</a
            ><br />
            <a
              href="3rdpartylicenses.txt"
              target="_blank"
              rel="noopener noreferrer"
              >Made possible by third-party software</a
            ><br />
            <br />
            <br />
            This project is licensed under:<br />
            Apache 2.0
            <br />
            <br />
            <br />
            <paint-ruler></paint-ruler>
            <br />
            <div class="storage">
              <span>Storage Available to Paint:</span>
              <span>${this.getFreeMemoryInKB()} KB</span>
              <span>System Resources:</span>
              <span>${this.getFreeMemoryPercentage()}% Free</span>
            </div>
            <br />
            <paint-button tabindex="0" @click="${this.onOK}">OK</paint-button>
          </div>
        </div>
      </paint-window>
    `}getFreeMemoryInKB(){if(this.totalFreeMemory===void 0)return`???`;let e=Math.round(this.totalFreeMemory/1024);return Intl.NumberFormat(`en-US`).format(e)}getFreeMemoryPercentage(){return this.freeMemoryPercentage===void 0?`???`:Math.round(this.freeMemoryPercentage)}onOK(){this.dispatchEvent(new CustomEvent(`close`))}};D([T({attribute:!1})],Ue.prototype,`totalFreeMemory`,void 0),D([T({attribute:!1})],Ue.prototype,`freeMemoryPercentage`,void 0),Ue=D([w(`paint-dialog-about`)],Ue);function We(e,t={}){return new Promise(n=>{let r=document.querySelector(`paint-app`)?.shadowRoot,i=document.createElement(e);Object.entries(t).forEach(([e,t])=>i[e]=t),i.addEventListener(`close`,e=>{r?.removeChild(i),n(e.detail)}),r?.appendChild(i)})}function O(e,t=null,n=``,r=`ok`){return We(`paint-dialog-message-box`,{prompt:e,icon:t,title:n,layout:r})}function k(e,t){let n=t?e.indexOf(t):-1;return y`${e.substring(0,n)}<span class="mnemonic"
      >${t}</span
    >${e.substring(n+1)}`}var A=class extends C{constructor(...e){super(...e),this.width=``,this.height=``,this.unit=`pels`,this.color=`colors`,this.units=[{value:`inches`,label:`Inches`,mnemonic:`I`},{value:`cm`,label:`Cm`,mnemonic:`m`},{value:`pels`,label:`Pels`,mnemonic:`P`}],this.colors=[{value:`black-and-white`,label:`Black and white`,mnemonic:`B`},{value:`colors`,label:`Colors`,mnemonic:`l`}]}static get styles(){return o`
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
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

      div.container > form > div.dimensions {
        display: grid;
        grid-template-columns: 44px 45px 47px 50px;
        align-items: center;
      }

      div.container > form > div.dimensions > span {
        padding-left: 2px; /* 9px; */
      }

      div.container > form > div.dimensions > input[type='text'] {
        box-sizing: border-box;
        width: 100%;
        height: 23px;
        outline: none;
      }

      div.container > form > fieldset {
        margin: 8px 0 1px 0;
      }

      div.container > form > fieldset input[type='radio'] {
        margin: 0;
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
    `}render(){return y` <paint-window caption="Attributes" help close>
      <div class="container">
        <form>
          <div class="dimensions">
            <span>${k(`Width:`,`W`)}</span>
            <input
              type="text"
              .value="${this.width}"
              @change="${e=>this.width=e.target.value}"
            />
            <span>${k(`Height:`,`H`)}</span>
            <input
              type="text"
              .value="${this.height}"
              @change="${e=>this.height=e.target.value}"
            />
          </div>

          <fieldset>
            <legend>Units</legend>
            ${this.units.map(({value:e,label:t,mnemonic:n})=>y`
                <label
                  ><input
                    type="radio"
                    name="unit"
                    value="${e}"
                    .checked="${this.unit===e}"
                    @change="${()=>this.unit=e}"
                    disabled
                  />
                  ${k(t,n)}</label
                >
              `)}
          </fieldset>

          <fieldset>
            <legend>Colors</legend>
            ${this.colors.map(({value:e,label:t,mnemonic:n})=>y`
                <label
                  ><input
                    type="radio"
                    name="color"
                    value="${e}"
                    .checked="${this.color===e}"
                    @change="${()=>this.color=e}"
                    disabled
                  />
                  ${k(t,n)}</label
                >
              `)}
          </fieldset>
        </form>

        <div class="buttons">
          <paint-button @click="${this.onOk}" tabindex="0">OK</paint-button>
          <paint-button @click="${this.onCancel}" tabindex="0"
            >Cancel
          </paint-button>
          <paint-button @click="${this.onDefault}" tabindex="0"
            >${k(`Default`,`D`)}
          </paint-button>
        </div>
      </div>
    </paint-window>`}async onOk(){let{width:e,height:t,unit:n,color:r}=this;e.length>5||t.length>5?await O(`Please enter no more than 5 characters.`,`warning`,`Paint`):this.dispatchEvent(new CustomEvent(`close`,{detail:{width:e,height:t,unit:n,color:r}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}onDefault(){this.width=screen.width.toString(),this.height=screen.height.toString(),this.unit=`pels`,this.color=`colors`}};D([E()],A.prototype,`width`,void 0),D([E()],A.prototype,`height`,void 0),D([E()],A.prototype,`unit`,void 0),D([E()],A.prototype,`color`,void 0),A=D([w(`paint-dialog-attributes`)],A);var Ge=[1,2,4,6,8],Ke=class extends C{constructor(...e){super(...e),this.currentMagnifierSize=1,this.selectedMagnifierSize=1}static get styles(){return o`
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
      }

      paint-window {
        width: 306px;
      }

      div.container {
        display: flex;
        margin: 11px;
      }

      div.container > form {
        flex: 1;
      }

      div.container > form > div.current-level {
        display: flex;
        margin-bottom: 6px;
      }

      div.container > form > div.current-level > span.label {
        margin-left: 10px;
        width: 128px;
      }

      div.container > form > fieldset {
        margin: 0;
      }

      div.container > form > fieldset > div.zoom-levels {
        display: grid;
        grid-template-rows: 1fr 1fr;
        grid-auto-flow: column;
        align-items: center;
      }

      div.container > form > fieldset label {
        margin: 7px 0;
      }

      div.container > form > fieldset label input[type='radio'] {
        margin-left: 0;
        margin-right: 0;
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
    `}firstUpdated(e){super.firstUpdated(e),this.selectedMagnifierSize=this.currentMagnifierSize}render(){return y`
      <paint-window caption="Custom Zoom" help close>
        <div class="container">
          <form>
            <div class="current-level">
              <span class="label">Current zoom:</span>
              <span>${this.currentMagnifierSize*100}</span>
            </div>
            <fieldset>
              <legend>Zoom to</legend>
              <div class="zoom-levels">
                ${Ge.map(e=>y`
                    <label>
                      <input
                        type="radio"
                        name="zoom"
                        value="${e}"
                        @change="${()=>this.selectedMagnifierSize=e}"
                        .checked="${this.selectedMagnifierSize===e}"
                      />
                      ${k((e*100).toString(),e.toString())}%
                    </label>
                  `)}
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
    `}onOk(){this.dispatchEvent(new CustomEvent(`close`,{detail:{magnifierSize:this.selectedMagnifierSize}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};D([T({type:Number,attribute:!1})],Ke.prototype,`currentMagnifierSize`,void 0),D([E()],Ke.prototype,`selectedMagnifierSize`,void 0),Ke=D([w(`paint-dialog-custom-zoom`)],Ke);var qe=class extends C{constructor(...e){super(...e),this.modes=[{value:`flip-horizontal`,text:`Flip horizontal`,mnemonic:`F`},{value:`flip-vertical`,text:`Flip vertical`,mnemonic:`v`},{value:`rotate`,text:`Rotate by angle`,mnemonic:`R`}],this.selectedMode=this.modes[0].value,this.degrees=[{value:90,mnemonic:`9`},{value:180,mnemonic:`1`},{value:270,mnemonic:`2`}],this.selectedDegree=this.degrees[0].value}static get styles(){return o`
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
      }

      .content {
        display: flex;
        padding: 13px;
      }

      .options {
        width: 174px;
        display: flex;
        flex-direction: column;
      }

      .options input[name='degree'] {
        margin-left: 50px;
      }

      .buttons {
        width: 75px;
        display: flex;
        flex-direction: column;
        margin-left: 8px;
      }

      .buttons paint-button {
        margin-bottom: 5px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}render(){return y`
      <paint-window caption="Flip and Rotate" help close>
        <div class="content">
          <div>
            <fieldset>
              <legend>Flip and Rotate</legend>
              <div class="options">
                ${this.modes.map(e=>y`
                    <label
                      ><input
                        type="radio"
                        name="mode"
                        value="${e.value}"
                        @change="${()=>this.selectedMode=e.value}"
                        .checked="${e.value===this.selectedMode}"
                      />
                      ${k(e.text,e.mnemonic)}</label
                    >
                  `)}
                ${this.degrees.map(e=>y`
                    <label
                      ><input
                        type="radio"
                        name="degree"
                        value="${e.value}"
                        @change="${()=>this.selectedDegree=e.value}"
                        .checked="${e.value==this.selectedDegree}"
                        ?disabled="${this.selectedMode!==`rotate`}"
                      />
                      ${k(`${e.value}°`,e.mnemonic)}</label
                    >
                  `)}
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
    `}getFlipRotateParams(){return this.selectedMode===`rotate`?{action:`rotate`,param:this.selectedDegree}:{action:`flip`,param:this.selectedMode===`flip-horizontal`?`horizontal`:`vertical`}}onOk(){this.dispatchEvent(new CustomEvent(`close`,{detail:this.getFlipRotateParams()}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};D([E()],qe.prototype,`selectedMode`,void 0),D([E()],qe.prototype,`selectedDegree`,void 0),qe=D([w(`paint-dialog-flip-and-rotate`)],qe);function Je(e){return e.element?.drawingContext??e}var Ye=2;function Xe(e){let t=Math.max(Ye,Math.floor(e/2)),n=[];for(let e=-t;e<=t;e++)for(let r=-t;r<=t;r++)r*r+e*e<=t*t&&n.push({x:r,y:e});return n}var Ze=class{onPointerDown(e,t,n,r){n.context&&(n.context.fillStyle=r.stroke.value),this.currentPosition={x:e,y:t},this.spray(n),this.intervalHandle=setInterval(()=>this.spray(n),30)}spray(e){let{airbrushSize:t,context:n}=Je(e);if(this.currentPosition&&n){let{x:e,y:r}=this.currentPosition,i=Xe(t);for(let t=0;t<10;t++){let t=i[Math.round(Math.random()*(i.length-1))];n.fillRect(e+t.x,r+t.y,1,1)}}}onPointerMove(e,t,n){this.intervalHandle!==void 0&&(this.spray(n),this.currentPosition={x:e,y:t})}onPointerUp(){this.intervalHandle!==void 0&&(clearInterval(this.intervalHandle),this.intervalHandle=this.currentPosition=void 0)}};function j(e){e?.dispatchEvent(new CustomEvent(`drawing-context-changed`,{detail:{...e.drawingContext},bubbles:!0,composed:!0}))}var Qe=class{onPointerDown(e,t,n){this.onPointerMove(e,t,n)}onPointerMove(e,t,n){n.context&&(n.previewColor=this.pickColor(e,t,n.context),j(n.element))}onPointerUp(e,t,n,r){n.context&&(n.previewColor=null,n.colors[r.stroke.key]=this.pickColor(e,t,n.context),n.previousEditingTool&&(n.tool=n.previousEditingTool),j(n.element))}pickColor(e,t,n){let[r,i,a]=n.getImageData(e,t,1,1).data;return`rgb(${r} ${i} ${a})`}};function M(e){e?.clearRect(0,0,e.canvas.width,e.canvas.height)}function N(e,t,n,r=!1){n?.dispatchEvent(new CustomEvent(`coordinate`,{detail:{x:e.x,y:e.y},bubbles:!0,composed:!0})),$e(et(t.x-e.x,r),et(t.y-e.y,r),n)}function $e(e,t,n){n?.dispatchEvent(new CustomEvent(`area`,{detail:{width:e,height:t},bubbles:!0,composed:!0}))}function P(e){e?.dispatchEvent(new CustomEvent(`area`,{bubbles:!0,composed:!0}))}function et(e,t){let n=Math.abs(e)+1;return t&&e<0?-n:n}function tt(e,t){let[n,r]=e.y<t.y||e.y===t.y&&e.x<=t.x?[e,t]:[t,e],i=Math.abs(r.x-n.x),a=r.y-n.y,o=Math.sign(r.x-n.x),s=Math.max(i,a),c=[];for(let e=0;e<=s;e++)c.push(i>=a?{x:n.x+o*e,y:n.y+nt(a*e,s)}:{x:n.x+o*nt(i*e,s),y:n.y+e});return c}function nt(e,t){return t===0?0:-Math.floor((t-2*e)/(2*t))}var rt=5,F=16,it=[11.25,33.75,56.25,78.75],at=[7,8],ot=[11,12];function st(e,t,n=!1){let r=n?[...e,...e.slice(0,1)]:e,i=r.filter(({x:e,y:t},n)=>n===0||e!==r[n-1].x||t!==r[n-1].y);return i.length===0?[]:pt(lt(i,ct(t)))}function ct(e){if(e<=rt){let t=e>>1,n=e-t;return[{x:n,y:n},{x:-t,y:n},{x:-t,y:-t},{x:n,y:-t}].flatMap(e=>Array(F/4).fill(e))}let t=it.map(t=>{let n=t*Math.PI/180;return{x:Math.floor(e/2*Math.cos(n)+.5),y:Math.floor(e/2*Math.sin(n)+.5)}}),n=[...t].reverse(),r=e-2*t[0].x;return[...t,...n.map(({x:e,y:t})=>({x:-e,y:t})),...t.map(({x:e,y:t})=>({x:-e,y:-t})),...n.map(({x:e,y:t})=>({x:e,y:-t}))].map(({x:e,y:t},n)=>({x:at.includes(n)?e-r:e,y:ot.includes(n)?t-r:t}))}function lt(e,t){if(e.length===1)return t.map(t=>ut(e[0],t));let n=e.slice(1).map((t,n)=>{let r=e[n],i=t.x-r.x,a=t.y-r.y;return{from:r,to:t,dx:i,dy:a,corner:ft(i,a)}}),r=(e,n,r)=>r.map(r=>ut(e,t[(n+r+F)%F])),i=(e,t)=>n.flatMap(({from:i,to:a,dx:o,dy:s,corner:c},l)=>{let u=[...r(i,c+e,[0]),...r(a,c+e,[0])],d=l+1<n.length?n[l+1]:void 0,f=!d||o*d.dy-s*d.dx>=0;if(!d||f!==t)return u;let p=(d.corner-c+F)%F,ee=f?dt(p-1):dt(p&&F-p-1).map(e=>-e);return[...u,...r(a,c+e,ee)]}),a=n[0],o=n[n.length-1],s=F/2,c=dt(7);return[...i(0,!0),...r(o.to,o.corner,c),...i(s,!1).reverse(),...r(a.from,a.corner+s,c)]}function ut(e,t){return{x:e.x+t.x,y:e.y+t.y}}function dt(e){return Array.from({length:Math.max(e,0)},(e,t)=>t+1)}function ft(e,t){if(t<0||t===0&&e<0)return(ft(-e,-t)+F/2)%F;let n=Math.abs(e),r=[2*t>n,t>=n,t>=2*n].filter(Boolean).length;return e>=0?12+r:3-r}function pt(e){let t=new Map;return e.forEach((n,r)=>{let i=e[(r+1)%e.length],a=Math.sign(i.y-n.y);mt(n,i).forEach((e,r)=>{let o=Math.min(n.y,i.y)+r,s=t.get(o)??[];s.push({x:e,direction:a}),t.set(o,s)})}),[...t].flatMap(([e,t])=>{let n=[...t].sort((e,t)=>e.x-t.x),r=0;return n.flatMap(({x:t,direction:i},a)=>{r+=i;let o=(a+1<n.length?n[a+1].x:t)-t;return r!==0&&o>0?[{x:t,y:e,width:o,height:1}]:[]})})}function mt(e,t){let[n,r]=e.y<t.y?[e,t]:[t,e],i=r.x-n.x,a=r.y-n.y,o=Math.abs(i)<=a;return Array.from({length:a},(e,t)=>{if(o)return n.x+Math.floor((2*t*i+a)/(2*a));if(t===0)return n.x;let r=Math.ceil((2*t+1)*Math.abs(i)/(2*a))-1;return n.x+Math.sign(i)*r})}var ht=2;function gt(e,t){return vt(e,t,!0)}function _t(e,t){return vt(e,t,!1)}function vt(e,t,n){if(t>1)return st(e,t,n);let r=n?[...e,...e.slice(0,1)]:e;return r.slice(1).flatMap((e,t)=>tt(r[t],e).map(e=>({...e,width:1,height:1})))}function yt(e){let t=e.map(({y:e})=>e),n=[];for(let r=Math.min(...t);r<=Math.max(...t);r++){let t=xt(e,r);for(let e=0;e+1<t.length;e+=2){let i=Math.floor(t[e])+1,a=Math.ceil(t[e+1])-1;i<=a&&n.push({x:i,y:r,width:a-i+1,height:1})}}return n}function bt(e){return[...yt(e),...gt(e,ht)]}function xt(e,t){let n=[];return e.forEach((r,i)=>{let a=e[(i+1)%e.length];r.y<=t!=a.y<=t&&n.push(r.x+(a.x-r.x)*(t-r.y)/(a.y-r.y))}),n.sort((e,t)=>e-t)}var St=500,Ct=2,wt=2,Tt=class{constructor(e=()=>Date.now()){this.now=e,this.corners=[],this.isSettingCorner=!1,this.hasDrawnOnPress=!1}onPointerDown(e,t,n,r,i={x:e*n.magnifierSize,y:t*n.magnifierSize}){let a={screenPosition:i,time:this.now(),button:r.stroke.key},o=this.lastPress?.button===a.button&&a.time-this.lastPress.time<=St&&Et(a.screenPosition,this.lastPress.screenPosition,Ct);this.lastPress=a,this.hasDrawnOnPress=!1,this.corners.length>0&&o?this.hasDrawnOnPress=this.close(n):(this.corners.length===0&&(this.corners=[{x:e,y:t}],this.color=r,j(n.element)),this.isSettingCorner=!0,this.drawPreview(n,{x:e,y:t}))}onPointerMove(e,t,n){this.isSettingCorner&&this.drawPreview(n,{x:e,y:t})}onPointerUp(e,t,n){if(!this.isSettingCorner)return this.hasDrawnOnPress;this.isSettingCorner=!1,this.corners.push({x:e,y:t});let r=wt*n.lineWidth;return Et({x:e,y:t},this.corners[0],r)?this.corners.length>2?this.close(n):(this.end(n),!1):(this.drawPreview(n),!1)}isDrawing(){return this.corners.length>0}onFinish(e){return this.close(e)}onCancel(e){return this.end(e).length>0}drawPreview({previewContext:e,canvas:t,element:n,lineWidth:r},i){if(!e||!t||!this.color)return;let a=i?[...this.corners,i]:this.corners,o=a.map(({x:e})=>e),s=a.map(({y:e})=>e);$e(Math.max(...o)-Math.min(...o)+2*r,Math.max(...s)-Math.min(...s)+2*r,n),M(e),e.fillStyle=this.color.stroke.value,Dt(e,_t(a,r))}end({previewContext:e,element:t}){let{corners:n}=this;return this.corners=[],this.color=void 0,this.lastPress=void 0,this.isSettingCorner=!1,M(e),n.length>0&&(P(t),j(t)),n}close(e){let{color:t}=this,n=this.end(e),{context:r,canvas:i,fillStyle:a,lineWidth:o}=e;return!r||!i||!t||n.length<2?!1:a.stroke?(a.fill&&(r.fillStyle=t.fill.value,Dt(r,yt(n))),r.fillStyle=t.stroke.value,Dt(r,gt(n,o)),!0):(r.fillStyle=t.fill.value,Dt(r,bt(n)),!0)}};function Et(e,t,n){return Math.abs(e.x-t.x)<=n&&Math.abs(e.y-t.y)<=n}function Dt(e,t){for(let{x:n,y:r,width:i,height:a}of t)e.fillRect(n,r,i,a)}var Ot=2;function kt(e,t,n,r=1/0){if(n>1)return Mt(e,t,n,r).map(({outline:e})=>e);let i=zt(e,t,r);return i.map((e,t)=>{let n=Bt(i,t);return n?[{left:e.left,right:n.left-1},{left:n.right+1,right:e.right}]:[e]})}function At(e,t,n,r=1/0){if(n>1)return Mt(e,t,n,r).map(({interior:e})=>e);let i=zt(e,t,r);return i.map((e,t)=>{let n=Bt(i,t);return n?[n]:[]})}function jt(e,t,n=1/0){return Mt(e,t,Ot,n).map(({outline:e,interior:t})=>{let n=[...e,...t];return n.length?[{left:Math.min(...n.map(({left:e})=>e)),right:Math.max(...n.map(({right:e})=>e))}]:[]})}function Mt(e,t,n,r){let i=Pt(e-2*n,t-2*n,r-2*n);return Ft(e,t,r).map((e,t)=>{let r=i[t-n];if(!e)return{outline:[],interior:[]};if(!r)return{outline:[e],interior:[]};let a=r.left+n,o=r.right+n;return{outline:[{left:e.left,right:a-1},{left:Math.min(e.right,o)+1,right:Math.max(e.right,o)}].filter(Nt),interior:[{left:a,right:Math.min(e.right,o)}].filter(Nt)}})}function Nt({left:e,right:t}){return e<=t}function Pt(e,t,n){return n>0?Ft(e,t,n):e>0&&t>0?Array(t).fill({left:0,right:e-1}):[]}function Ft(e,t,n){if(e<2||t<2)return[];let r=Math.min(e,n),i=Math.min(t,n),a=Math.floor((r-1)/2),o=Math.floor((i-1)/2),s=Vt(a,o),c=i%2==1,l=a>0&&s[o]===0,u=l&&r%2==1,d=s;u?d=Lt(s,c):c&&(d=Rt(s));let f=It(e,t,s,d);return u?f[0]=void 0:l&&c&&(f[t-1]=void 0),f}function It(e,t,n,r){let i=n[0],a=n.length-1,o=[];for(let s=0;s<t;s++){let c=s>a,l=Math.max(c?s-(t-1-a):a-s,0),u=c?r:n,d=i-n[l],f=e-1-i+u[l];o.push(d<=f?{left:d,right:f}:void 0)}return o}function Lt(e,t){let n=e.filter(t=>t===e[0]).length,r=t?n:Math.ceil(n/2);return e.map((e,t)=>t<r?e:e-1)}function Rt(e){let t=[...e];for(let n=1;n<e.length;n++){let r=(e[n+1]??-1)+1;if(e[n]>r){t[n]=r;break}}return t}function zt(e,t,n){if(e<2||t<2)return[];let r=Math.floor((Math.min(e,n)-1)/2),i=Math.floor((Math.min(t,n)-1)/2),a=Vt(r,i),o=[];for(let n=0;n<t;n++){let s=r-a[Math.max(n<=i?i-n:n-(t-1-i),0)];o.push({left:s,right:e-1-s})}return o}function Bt(e,t){let n=e[t-1],r=e[t+1];if(!n||!r)return;let i=Math.max(e[t].left+1,n.left,r.left),a=Math.min(e[t].right-1,n.right,r.right);return i<=a?{left:i,right:a}:void 0}function Vt(e,t){let n=e>t,r=Ht(Math.min(e,t),Math.max(e,t)),i=Array(t+1).fill(0);for(let e of r){let[t,r]=n?[e[1],e[0]]:e;i[r]=Math.max(i[r],t)}for(let e=t-1;e>=0;e--)i[e]=Math.max(i[e],i[e+1]);return i}function Ht(e,t){let n=e*e,r=t*t,i=0,a=t,o=[[i,a]],s=4*r-4*n*t+n;for(;a>0&&i<e&&r*i<n*a;){if(s<0){if(r*(i+1)>=n*a&&Ut(n,r,i+1,a)>=0)break;s+=4*r*(2*i+3)}else s+=4*(r*(2*i+3)+n*(2-2*a)),a--;i++,o.push([i,a])}for(s=Ut(n,r,i,a);a>0;)s<0?(s+=4*(r*(2*i+2)+n*(3-2*a)),i++):s+=4*n*(3-2*a),a--,o.push([i,a]);return o.push([e,0]),o}function Ut(e,t,n,r){return 4*t*(n*n+n)+t+4*e*(r-1)*(r-1)-4*e*t}var Wt=10;function Gt(e,t,n){let[r,i]=e.y<t.y||e.y===t.y&&e.x<=t.x?[e,t]:[t,e],a=qt(n);return[...Kt(a,r),...Kt(Xt(i.x-r.x,i.y-r.y,n),r),...Kt(a,i)]}function Kt(e,{x:t,y:n}){return e.map(e=>({...e,x:e.x+t,y:e.y+n}))}function qt(e){let t=e>>1;return Jt(e).map(({left:e,right:n},r)=>({x:e-t,y:r-t,width:n-e+1,height:1}))}function Jt(e){return e===1?[{left:0,right:0}]:e===6?[2,1,0,0,1,2].map(e=>({left:e,right:5-e})):kt(e,e,1).map(e=>({left:e[0].left,right:e[e.length-1].right}))}function Yt(e){return Jt(e+1)}function Xt(e,t,n){if(e===0&&t===0)return[];let r=Zt(e,t,n),i=n>>1;return Kt(Math.abs(e)>t?tn(e,t,n,r):$t(e,t,r),{x:-i,y:-i})}function Zt(e,t,n){let r=Yt(n);if(t===0)return{left:{x:r[n].left,y:n},right:{x:r[0].right,y:0}};let i=(n,i)=>{let a=r.map((r,a)=>i*Qt({x:r[n],y:a},e,t)),o=a.findIndex((e,t)=>t+1<a.length&&a[t+1]<e),s=o<0?a:a.slice(0,o+1),c=s.indexOf(Math.max(...s));return{x:r[c][n],y:c}};return{left:i(`left`,-1),right:i(`right`,1)}}function Qt(e,t,n){let r=Math.floor(Wt*e.y*Math.abs(t)/n);return Wt*e.x-Math.sign(t)*r}function $t(e,t,{left:n,right:r}){let i=[r,{x:r.x+e,y:r.y+t},{x:n.x+e,y:n.y+t},n],a=Math.min(n.y,r.y),o=Math.max(n.y,r.y)+t,s=[];for(let e=a;e<o;e++){let t=i.flatMap((t,n)=>en(t,i[(n+1)%i.length],e)),n=Math.min(...t)+1,r=Math.max(...t);n<=r&&s.push({x:n,y:e,width:r-n+1,height:1})}return s}function en(e,t,n){if(n<Math.min(e.y,t.y)||n>Math.max(e.y,t.y))return[];if(e.y===t.y)return[e.x-1,t.x-1];let r=Math.sign(t.y-e.y),i=r*(t.x-e.x)*(n-e.y),a=r*(t.y-e.y);return[e.x+Math.floor((2*i-a)/(2*a))]}function tn(e,t,n,r){let i=Math.abs(e),a=e<0,o=({x:e,y:t})=>a?{x:n-e,y:t}:{x:e,y:t},[s,c]=a?[o(r.left),o(r.right)]:[r.right,r.left],l=e=>{let n=Math.max(0,Math.min(i,e)),r=Math.floor((2*t*n+i)/(2*i));return t>0&&n>0?Math.max(r,1):r},u=[];for(let e=c.x+1;e<=i+s.x;e++){let t=e>s.x?s.y+l(e-s.x):nn(s,c,e),r=c.y-1+l(e-c.x);u.push({x:a?n-e:e-1,y:t,width:1,height:r-t+1})}return u}function nn(e,t,n){let r=Math.sign(t.x-e.x),i=r*(n-e.x)*(t.y-e.y),a=r*(t.x-e.x);return e.y+Math.floor((2*i-a)/(2*a))+1}function rn(e,t,n,r){let i=n>1?Gt(e,t,n):tt(e,t).map(e=>({...e,width:1,height:1}));for(let e of i)r.fillRect(e.x,e.y,e.width,e.height)}var an=class{constructor(){this.from={x:0,y:0},this.to={x:0,y:0}}onPointerDown(e,t,{context:n,pencilSize:r},i){n&&(n.fillStyle=i.stroke.value,this.from=this.to={x:e,y:t},rn(this.from,this.to,r,n))}onPointerMove(e,t,{context:n,pencilSize:r}){n&&((e!==this.to.x||t!==this.to.y)&&(this.from=this.to,this.to={x:e,y:t}),rn(this.from,this.to,r,n))}},I=function(e){var t={};function n(r){if(t[r])return t[r].exports;var i=t[r]={i:r,l:!1,exports:{}};return e[r].call(i.exports,i,i.exports,n),i.l=!0,i.exports}return n.m=e,n.c=t,n.d=function(e,t,r){n.o(e,t)||Object.defineProperty(e,t,{enumerable:!0,get:r})},n.r=function(e){typeof Symbol<`u`&&Symbol.toStringTag&&Object.defineProperty(e,Symbol.toStringTag,{value:`Module`}),Object.defineProperty(e,"__esModule",{value:!0})},n.t=function(e,t){if(t&1&&(e=n(e)),t&8||t&4&&typeof e==`object`&&e&&e.__esModule)return e;var r=Object.create(null);if(n.r(r),Object.defineProperty(r,"default",{enumerable:!0,value:e}),t&2&&typeof e!=`string`)for(var i in e)n.d(r,i,function(t){return e[t]}.bind(null,i));return r},n.n=function(e){var t=e&&e.__esModule?function(){return e.default}:function(){return e};return n.d(t,`a`,t),t},n.o=function(e,t){return Object.prototype.hasOwnProperty.call(e,t)},n.p=``,n(n.s=0)}([function(e,t,n){n.r(t),n.d(t,`isSameColor`,(function(){return a})),n.d(t,`setColorAtPixel`,(function(){return i})),n.d(t,`getColorAtPixel`,(function(){return r})),n.d(t,`colorToRGBA`,(function(){return s})),n.d(t,`hex2RGBA`,(function(){return o}));function r(e,t,n){var r=e.width,i=e.data,a=4*(n*r+t);if(i[a+3]===void 0)throw Error(`Invalid pixel coordinates: x=`+t+`; y=`+n);return{r:i[a],g:i[a+1],b:i[a+2],a:i[a+3]}}function i(e,t,n,r){var i=e.width,a=e.data,o=4*(r*i+n);if(a[o+3]===void 0)throw Error(`Invalid pixel coordinates. Cannot set color at: x=`+n+`; y=`+r);a[o+0]=t.r&255,a[o+1]=t.g&255,a[o+2]=t.b&255,a[o+3]=t.a&255}function a(e,t,n){return n===void 0&&(n=0),!(Math.abs(e.r-t.r)>n||Math.abs(e.g-t.g)>n||Math.abs(e.b-t.b)>n||Math.abs(e.a-t.a)>n)}function o(e,t){t===void 0&&(t=255);var n=e;if(e.indexOf(`#`)===0&&(n=e.slice(1)),n.length===3&&(n=n[0]+n[0]+n[1]+n[1]+n[2]+n[2]),n.length!==6)throw Error(`Invalid HEX color `+n+`.`);return{r:parseInt(n.slice(0,2),16),g:parseInt(n.slice(2,4),16),b:parseInt(n.slice(4,6),16),a:t}}function s(e){if(e.indexOf(`rgba`)!==-1){var t=/rgba\(.*?([0-9]{1,3}).*?([0-9]{1,3}).*?([0-9]{1,3}).*?([0-9\.]{1,})/g.exec(e);t[0];var n=t[1],r=t[2],i=t[3],a=t[4];return{r:parseInt(n),g:parseInt(r),b:parseInt(i),a:Math.ceil(parseFloat(a)*255)}}if(e.indexOf(`rgb`)!==-1){var s=/rgb\(.*?([0-9]{1,3}).*?([0-9]{1,3}).*?([0-9]{1,3})/g.exec(e);s[0];var n=s[1],r=s[2],i=s[3];return{r:parseInt(n),g:parseInt(r),b:parseInt(i),a:255}}if(e.indexOf(`#`)!==-1)return o(e);throw Error(`Unsupported color format. Please use CSS rgba, rgb, or HEX!`)}t.default=function(){function e(e){this.collectModifiedPixels=!1,this.modifiedPixelsCount=0,this.modifiedPixels=new Set,this._tolerance=0,this._queue=[],this.imageData=e,this.isSameColor=a,this.setColorAtPixel=i,this.getColorAtPixel=r,this.colorToRGBA=s}return e.prototype.fill=function(e,t,n,r){this._newColor=this.colorToRGBA(e),this._replacedColor=this.getColorAtPixel(this.imageData,t,n),this._tolerance=r,this.isSameColor(this._replacedColor,this._newColor,this._tolerance)||(this.addToQueue([t,t,n,-1]),this.fillQueue())},e.prototype.addToQueue=function(e){this._queue.push(e)},e.prototype.popFromQueue=function(){return this._queue.length?this._queue.pop():null},e.prototype.isValidTarget=function(e){if(e!==null){var t=this.getColorAtPixel(this.imageData,e.x,e.y);return this.isSameColor(this._replacedColor,t,this._tolerance)}},e.prototype.fillLineAt=function(e,t){if(!this.isValidTarget({x:e,y:t}))return[-1,-1];this.setPixelColor(this._newColor,{x:e,y:t});for(var n=e,r=e,i=this.getPixelNeighbour(`left`,n,t);i&&this.isValidTarget(i);)this.setPixelColor(this._newColor,i),n=i.x,i=this.getPixelNeighbour(`left`,n,t);for(i=this.getPixelNeighbour(`right`,r,t);i&&this.isValidTarget(i);)this.setPixelColor(this._newColor,i),r=i.x,i=this.getPixelNeighbour(`right`,r,t);return[n,r]},e.prototype.fillQueue=function(){for(var e=this.popFromQueue();e;){for(var t=e[0],n=e[1],r=e[2],i=e[3],a=t;a!==-1&&a<=n;){var o=this.fillLineAt(a,r),s=o[0],c=o[1];s!==-1&&(s>=t&&c<=n&&i!==-1?(i<r&&r+1<this.imageData.height&&this.addToQueue([s,c,r+1,r]),i>r&&r>0&&this.addToQueue([s,c,r-1,r])):(r>0&&this.addToQueue([s,c,r-1,r]),r+1<this.imageData.height&&this.addToQueue([s,c,r+1,r]))),c===-1&&a<=n?a+=1:a=c+1}e=this.popFromQueue()}},e.prototype.setPixelColor=function(e,t){this.setColorAtPixel(this.imageData,e,t.x,t.y),this.modifiedPixelsCount++,this.collectModifiedPixels&&this.modifiedPixels.add(t.x+`|`+t.y)},e.prototype.getPixelNeighbour=function(e,t,n){t|=0,n|=0;var r;switch(e){case`right`:r={x:t+1|0,y:n};break;case`left`:r={x:t-1|0,y:n}}return r.x>=0&&r.x<this.imageData.width?r:null},e}()}]);I===void 0&&console.error(`esm-webpack-plugin: nothing exported!`);var on=I.default;I.isSameColor,I.setColorAtPixel,I.getColorAtPixel,I.colorToRGBA,I.hex2RGBA;var sn=class{onPointerDown(e,t,{canvas:n,context:r},i){if(n&&r){let a=new on(r.getImageData(0,0,n.width,n.height));a.fill(i.stroke.value,e,t,0),r.putImageData(a.imageData,0,0)}}};function cn(e,t,n,r){for(let i of qt(n))r.fillRect(e+i.x,t+i.y,i.width,i.height)}function ln(e,t,n,r,i){let a=Math.abs(n-e),o=e<n?1:-1,s=-Math.abs(r-t),c=t<r?1:-1,l=a+s,u;for(;;){if(i(e,t),u=2*l,u>=s){if(e===n)break;l+=s,e+=o}if(u<=a){if(t===r)break;l+=a,t+=c}}}function un(e){return e.size===1?{type:`square`,size:1}:e}var dn=class{constructor(){this.previous={x:0,y:0}}onPointerHover(e,t,{canvas:n,brush:r,previewContext:i},a){n&&i&&(M(i),i.fillStyle=a.stroke.value,this.drawBrush(e,t,un(r),i))}onPointerDown(e,t,{brush:n,context:r},i){r&&(r.fillStyle=i.stroke.value,this.drawBrush(e,t,un(n),r),this.previous={x:e,y:t})}onPointerMove(e,t,{brush:n,context:r}){if(r){let i={...this.previous};ln(this.previous.x,this.previous.y,e,t,(e,t)=>{let a={x:e-i.x,y:t-i.y};this.drawBrush(e,t,un(n),r,a),i={x:e,y:t}}),this.previous={x:e,y:t}}}drawBrush(e,t,{type:n,size:r},i,a){if(n===`circle`)return cn(e,t,r,i);let o=Math.floor(r/2);if(n===`square`)return this.drawSquare(e,t,o,r,i);let s=r%2==0?-1:0,c=a?t-Math.min(0,a.y):0;if(n===`forward-diagonal`){if(a&&a.y!==0){let t=a.y===-1&&a.x===-1?e:e-1;this.drawForwardLine(t,c,o,s,i)}this.drawForwardLine(e,t,o,s,i)}else if(n===`backward-diagonal`){if(a&&a.y!==0){let t=a.y===-1&&a.x===1?e:e+1;this.drawBackwardLine(t,c,o,s,i)}this.drawBackwardLine(e,t,o,s,i)}else throw Error(`Unknown brush type.`)}drawSquare(e,t,n,r,i){i.fillRect(e-n,t-n,r,r)}drawForwardLine(e,t,n,r,i){let a={x:e-n,y:t+n+r},o={x:e+n+r,y:t-n};ln(a.x,a.y,o.x,o.y,(e,t)=>{i.fillRect(e,t,1,1)})}drawBackwardLine(e,t,n,r,i){let a={x:e-n,y:t-n},o={x:e+n+r,y:t+n+r};ln(a.x,a.y,o.x,o.y,(e,t)=>{i.fillRect(e,t,1,1)})}},fn=1/3;function pn(e,t,n,r){let[i=e,a=i]=n,o=n.length>0?mn([e,i,a,t]):[e,t];return r>1?st(o,r):o.slice(1).flatMap((e,t)=>tt(o[t],e).filter(({x:t,y:n})=>t!==e.x||n!==e.y).map(e=>({...e,width:1,height:1})))}function mn(e){if(hn(e))return[_n(e[0]),_n(e[3])];let[t,n]=gn(e);return[...mn(t).slice(0,-1),...mn(n)]}function hn([e,t,n,r]){return Math.max(Math.abs(e.x-2*t.x+n.x),Math.abs(e.y-2*t.y+n.y),Math.abs(t.x-2*n.x+r.x),Math.abs(t.y-2*n.y+r.y))<=2*fn}function gn([e,t,n,r]){let i=L(e,t),a=L(t,n),o=L(n,r),s=L(i,a),c=L(a,o),l=L(s,c);return[[e,i,s,l],[l,c,o,r]]}function L(e,t){return{x:(e.x+t.x)/2,y:(e.y+t.y)/2}}function _n({x:e,y:t}){return{x:Math.floor(e+.5),y:Math.floor(t+.5)}}var vn=3,yn=class{constructor(){this.points=[],this.isSettingPoint=!1}onPointerDown(e,t,n,r){this.color=r,this.isSettingPoint=!0,this.start??={x:e,y:t},this.drawPreview(n,{x:e,y:t})}onPointerMove(e,t,n){this.isSettingPoint&&this.drawPreview(n,{x:e,y:t})}onPointerUp(e,t,n){if(!this.isSettingPoint)return!1;if(this.isSettingPoint=!1,this.points.push({x:e,y:t}),this.points.length<vn)return this.drawPreview(n,{x:e,y:t}),!1;let{start:r,points:i,color:a}=this;this.end(n);let{context:o,lineWidth:s}=n;return!o||!r||!a?!1:(o.fillStyle=a.stroke.value,bn(o,r,i,s),!0)}onFinish(e){return this.end(e),!1}onCancel(e){return this.end(e),!1}drawPreview({previewContext:e,element:t,lineWidth:n},r){let{start:i,color:a}=this;e&&i&&a&&(N(i,r,t,!0),M(e),e.fillStyle=a.stroke.value,bn(e,i,this.isSettingPoint?[...this.points,r]:this.points,n))}end({previewContext:e,element:t}){let n=this.start!==void 0;this.start=void 0,this.points=[],this.color=void 0,this.isSettingPoint=!1,M(e),n&&P(t)}};function bn(e,t,[n,...r],i){for(let a of pn(t,n,r,i))e.fillRect(a.x,a.y,a.width,a.height)}var xn=class{constructor(){this.startPosition={x:0,y:0}}onPointerDown(e,t,{element:n}){this.startPosition={x:e,y:t},N(this.startPosition,{x:e,y:t},n,!0)}onPointerMove(e,t,n,r){let{canvas:i,element:a,previewContext:o}=n;i&&o&&this.draw(e,t,n,r,o),N(this.startPosition,{x:e,y:t},a,!0)}onPointerUp(e,t,n,r){let{canvas:i,context:a,element:o}=n;i&&a&&this.draw(e,t,n,r,a),P(o)}draw(e,t,n,r,i){M(n.previewContext);let a={left:Math.min(this.startPosition.x,e),top:Math.min(this.startPosition.y,t),width:Math.abs(e-this.startPosition.x),height:Math.abs(t-this.startPosition.y)};this.drawShape(a,n,r,i)}},Sn=class extends xn{drawShape({left:e,top:t,width:n,height:r},{fillStyle:i,lineWidth:a},o,s){if(!i.stroke){s.fillStyle=o.fill.value,s.fillRect(e,t,n,r);return}if(a===1&&n===1&&r===1)return;let c=n-2*a,l=r-2*a;if(s.fillStyle=o.stroke.value,c<=0||l<=0){s.fillRect(e,t,n,r);return}let u=e+a,d=t+a;s.fillRect(e,t,n,a),s.fillRect(e,d+l,n,a),s.fillRect(e,d,a,l),s.fillRect(u+c,d,a,l),i.fill&&(s.fillStyle=o.fill.value,s.fillRect(u,d,c,l))}},Cn=class extends xn{constructor(...e){super(...e),this.cornerSize=1/0}drawShape(e,{fillStyle:t,lineWidth:n},r,i){let{width:a,height:o}=e;if(!t.stroke){let t=jt(a,o,this.cornerSize);this.drawRows(i,e,t,r.fill.value);return}if(t.fill){let t=At(a,o,n,this.cornerSize);this.drawRows(i,e,t,r.fill.value)}let s=kt(a,o,n,this.cornerSize);this.drawRows(i,e,s,r.stroke.value)}drawRows(e,t,n,r){e.fillStyle=r,n.forEach((n,r)=>{for(let{left:i,right:a}of n)e.fillRect(t.left+i,t.top+r,a-i+1,1)})}},wn=class extends Cn{constructor(...e){super(...e),this.cornerSize=18}},Tn=class{constructor(){this.startPosition={x:0,y:0}}onPointerDown(e,t,{previewContext:n,context:r,element:i},a){n&&r&&(this.startPosition={x:e,y:t},n.fillStyle=r.fillStyle=a.stroke.value,N(this.startPosition,{x:e,y:t},i,!0))}onPointerMove(e,t,{previewContext:n,canvas:r,element:i,lineWidth:a}){r&&n&&(this.drawLine(e,t,n,n,a),N(this.startPosition,{x:e,y:t},i,!0))}onPointerUp(e,t,{previewContext:n,context:r,canvas:i,element:a,lineWidth:o}){n&&r&&i&&this.drawLine(e,t,r,n,o),P(a)}drawLine(e,t,n,r,i){M(r),rn(this.startPosition,{x:e,y:t},i,n)}};function En(e,t,n){M(n),n?.setLineDash([4]),n?.strokeRect(e.x+.5,e.y+.5,t.x-e.x,t.y-e.y),n?.setLineDash([])}var Dn=class{constructor(){this.startPosition={x:0,y:0}}onPointerDown(e,t,n){this.startPosition={x:e,y:t},n.selection=null,j(n.element)}onPointerMove(e,t,{element:n,previewContext:r}){En(this.startPosition,{x:e,y:t},r),N(this.startPosition,{x:e,y:t},n)}onPointerUp(e,t,n){let{element:r,previewContext:i}=n;M(i),P(r);let a=Math.abs(e-this.startPosition.x),o=Math.abs(t-this.startPosition.y),s=Math.min(e,this.startPosition.x),c=Math.min(t,this.startPosition.y);a!==0&&o!==0&&(n.selection={x:s,y:c,width:a,height:o},j(r))}};function On(e){return{r:parseInt(e.slice(1,3),16),g:parseInt(e.slice(3,5),16),b:parseInt(e.slice(5,7),16)}}var kn=class{constructor(){this.previous={x:0,y:0}}onPointerHover(e,t,{canvas:n,previewContext:r,eraserSize:i,colors:a}){n&&r&&(M(r),e>0&&e<n.width&&t>0&&t<n.height&&(r.fillStyle=`black`,r.fillRect(...this.getFillRectArgs(e,t,i)),i>2&&(r.fillStyle=a.secondary,r.fillRect(...this.getFillRectArgs(e,t,i-2)))))}onPointerDown(e,t,n,r){this.previous={x:e,y:t},this.handleEraser(e,t,n,r)}onPointerMove(e,t,n,r){ln(this.previous.x,this.previous.y,e,t,(e,t)=>{this.handleEraser(e,t,n,r)}),this.previous={x:e,y:t}}handleEraser(e,t,{context:n,eraserSize:r,colors:i},a){if(n){if(a.stroke.key===`primary`)n.fillStyle=i.secondary,n.fillRect(...this.getFillRectArgs(e,t,r));else{let{r:a,g:o,b:s}=On(i.primary),{r:c,g:l,b:u}=On(i.secondary),[d,f,p,ee]=this.getFillRectArgs(e,t,r),te=n.getImageData(d,f,p,ee),{data:m}=te;for(let e=0;e<m.length;e+=4)m[e]===a&&m[e+1]===o&&m[e+2]===s&&(m[e]=c,m[e+1]=l,m[e+2]=u);n.putImageData(te,d,f)}}}getFillRectArgs(e,t,n){let r=Math.floor(n/2);return[e-r,t-r,n,n]}};function R(e){e.view.textToolbar=e.text.showToolbar&&e.text.active}var An=class{constructor(){this.startPosition={x:0,y:0}}onPointerDown(e,t){this.startPosition={x:e,y:t}}onPointerMove(e,t,{previewContext:n,element:r}){En(this.startPosition,{x:e,y:t},n),N(this.startPosition,{x:e,y:t},r)}onPointerUp(e,t,n){M(n.previewContext);let r=n.text.x=Math.min(e,this.startPosition.x),i=n.text.y=Math.min(t,this.startPosition.y),a=Math.max(e,this.startPosition.x),o=Math.max(t,this.startPosition.y),s=a-r,c=o-i;s<10||c<10||(P(n.element),n.text.active=!0,R(n),n.text.width=s,n.text.height=c,j(n.element))}},jn=class{onPointerDown(e,t,n){n.magnifierSize===1?n.magnifierSize=n.previousMagnifierSize:(n.previousMagnifierSize=n.magnifierSize,n.magnifierSize=1),j(n.element)}onPointerUp(e,t,n){n.tool=n.previousEditingTool,j(n.element)}},Mn={tooltip:`Free-Form Select`,helpText:`Selects a free-form part of the picture to move, copy, or edit.`,imagePosition:`0 0`},Nn={tooltip:`Select`,helpText:`Selects a rectangular part of the picture to move, copy, or edit.`,imagePosition:`-16px 0`,instance:new Dn},Pn={tooltip:`Eraser/Color Eraser`,helpText:`Erases a portion of the picture, using the selected eraser shape.`,imagePosition:`-32px 0`,instance:new kn,cursor:`none`,size:`eraser`},Fn={tooltip:`Fill With Color`,helpText:`Fills an area with the current drawing color.`,imagePosition:`-48px 0`,instance:new sn},In={tooltip:`Pick Color`,helpText:`Picks up a color from the picture for drawing.`,imagePosition:`-64px 0`,instance:new Qe},Ln={tooltip:`Magnifier`,helpText:`Changes the magnification.`,imagePosition:`-80px 0`,instance:new jn,cursor:`zoom-in`},Rn={tooltip:`Pencil`,helpText:`Draws a free-form line one pixel wide.`,imagePosition:`-96px 0`,instance:new an,size:`pencil`},zn={tooltip:`Brush`,helpText:`Draws using a brush with the selected shape and size.`,imagePosition:`-112px 0`,instance:new dn,size:`brush`},Bn={tooltip:`Airbrush`,helpText:`Draws using an airbrush of the selected size.`,imagePosition:`-128px 0`,instance:new Ze,size:`airbrush`},Vn={tooltip:`Text`,helpText:`Inserts text into the picture.`,imagePosition:`-144px 0`,instance:new An},Hn={tooltip:`Line`,helpText:`Draws a straight line with the selected line width.`,imagePosition:`-160px 0`,instance:new Tn,size:`line-width`},Un={tooltip:`Curve`,helpText:`Draws a curved line with the selected line width.`,imagePosition:`-176px 0`,instance:new yn,size:`line-width`},Wn={tooltip:`Rectangle`,helpText:`Draws a rectangle with the selected fill style.`,imagePosition:`-192px 0`,instance:new Sn,size:`line-width`},Gn={tooltip:`Polygon`,helpText:`Draws a polygon with the selected fill style.`,imagePosition:`-208px 0`,instance:new Tt,size:`line-width`},Kn={tooltip:`Ellipse`,helpText:`Draws an ellipse with the selected fill style.`,imagePosition:`-224px 0`,instance:new Cn,size:`line-width`},qn={tooltip:`Rounded Rectangle`,helpText:`Draws a rounded rectangle with the selected fill style.`,imagePosition:`-240px 0`,instance:new wn,size:`line-width`},Jn=[Mn,Nn,Pn,Fn,In,Ln,Rn,zn,Bn,Vn,Hn,Un,Wn,Gn,Kn,qn],Yn={primary:`#000000`,secondary:`#FFFFFF`},Xn=`#000000.#808080.#800000.#808000.#008000.#008080.#000080.#800080.#808040.#004040.#0080FF.#004080.#4000FF.#804000.#FFFFFF.#C0C0C0.#FF0000.#FFFF00.#00FF00.#00FFFF.#0000FF.#FF00FF.#FFFF80.#00FF80.#80FFFF.#8080FF.#FF0080.#FF8040`.split(`.`),z={lineWidth:1,colors:{...Yn},palette:[...Xn],selectedPaletteIndex:0,previewColor:null,drawOpaque:!0,pencilSize:1,eraserSize:8,magnifierSize:1,previousMagnifierSize:4,showGrid:!1,brush:{type:`circle`,size:4},airbrushSize:9,fillStyle:{stroke:!0,fill:!1},tool:Rn,previousEditingTool:Rn,selection:null,view:{statusBar:!0,colorBox:!0,toolBox:!0,textToolbar:!1},document:{title:`untitled`,dirty:!1},text:{active:!1,font:`Arial`,size:12,showToolbar:!0,bold:!1,italic:!1,underline:!1},element:null,previewCanvas:null,previewContext:null,canvas:null,context:null,history:null},Zn=[8,9,10,11,12,14,16,18,20,22,24,26,28,36,48,72],Qn=[`Arial`,`Verdana`,`Tahoma`,`Trebuchet MS`,`Times New Roman`,`Georgia`,`Garamond`,`Courier New`,`Brush Script MT`],$n;async function er(){return $n||Promise.resolve([...Qn])}function tr(){return!$n&&`queryLocalFonts`in window&&($n=nr(),!0)}async function nr(){let e=[];for await(let t of await window.queryLocalFonts())e.push(t.family);return e.filter((t,n)=>e.indexOf(t)===n)}var rr=class extends C{constructor(...e){super(...e),this.drawingContext=z,this.fonts=[],this.fontSizes=Zn}static get styles(){return o`
      paint-window {
        position: absolute;
        top: 0;
      }

      .content {
        display: flex;
        align-items: start;
        padding: 4px 7px 4px 5px;
      }

      .font-list {
        width: 164px;
        height: 20px;

        margin-right: 9px;
      }

      .font-sizes {
        width: 72px;
        height: 21px;

        margin-right: 11px;
      }

      paint-button {
        height: 22px;
        width: 23px;
      }

      paint-button svg {
        width: 10px;
        height: 10px;
      }

      paint-button svg path {
        fill: currentColor;
      }
    `}async firstUpdated(e){super.firstUpdated(e),this.fonts=await er(),this.addEventListener(`close`,()=>{this.drawingContext.text.showToolbar=!1,R(this.drawingContext),j(this)})}updateFont(e){this.drawingContext.text.font=e.target.value,j(this)}updateSize(e){this.drawingContext.text.size=parseInt(e.target.value),j(this)}toggle(e){this.drawingContext.text[e]=!this.drawingContext.text[e],j(this)}render(){return this.drawingContext.view.textToolbar?y`
      <paint-window caption="Fonts" tool close>
        <div class="content">
          <select
            class="font-list"
            @click="${()=>this.onFontListClick()}"
            @change="${e=>this.updateFont(e)}"
          >
            ${this.fonts.map(e=>y` <option
                  value="${e}"
                  ?selected="${e===this.drawingContext.text.font}"
                >
                  ${e}
                </option>`)}
          </select>
          <select
            class="font-sizes"
            @change="${e=>this.updateSize(e)}"
          >
            ${this.fontSizes.map(e=>y` <option
                  value="${e}"
                  ?selected="${e===this.drawingContext.text.size}"
                >
                  ${e}
                </option>`)}
          </select>
          <paint-button @click="${()=>this.toggle(`bold`)}" tabindex="0">
            <svg><path d="M0,0h7v1h1v3H7v1h1v3H7v1H0V8h5V1H4v3h1v1H4v3H1V1H0z"></svg>
          </paint-button>
          <paint-button @click="${()=>this.toggle(`italic`)}" tabindex="0">
            <svg><path d="M4,0h5v1H7v1H6v2H5v2H4v2h1v1H0V8h2V6h1V4h1V2h1V1H4z"></svg>
          </paint-button>
          <paint-button @click="${()=>this.toggle(`underline`)}" tabindex="0">
            <svg><path d="M0,0h3v5h2V0h2v9H1V8h6V7H2V6H1V1H0z"></svg>
          </paint-button>
        </div>
      </paint-window>
    `:y``}async onFontListClick(){tr()&&(this.fonts=await er())}};D([T({type:Object})],rr.prototype,`drawingContext`,void 0),D([E()],rr.prototype,`fonts`,void 0),rr=D([w(`paint-dialog-text-toolbar`)],rr);var B=class extends C{constructor(...e){super(...e),this.prompt=``,this.title=``,this.icon=null,this.layout=`ok`}static get styles(){return o`
      paint-window {
        position: absolute;
        top: 0;

        max-width: 400px;
      }

      paint-window .content {
        margin: 11px;
        display: grid;

        grid-template-columns: auto 1fr;
        grid-row-gap: 17px;
        align-items: center;
      }

      paint-window img.icon {
        width: 32px;
        height: 32px;

        margin-right: 17px;

        image-rendering: pixelated;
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
    `}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>this.window?.center())}render(){return y`
      <paint-window caption="${this.title}" close>
        <div class="content">
          ${this.getIcon()}
          <div class="prompt">${this.prompt}</div>
          <div class="buttons">${this.getDialogLayout()}</div>
        </div>
      </paint-window>
    `}getIcon(){return this.icon===`warning`?y` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAElBMVEUAAAAAAAAAgACAgIDAwMD//wCJvpKsAAAAAXRSTlMAQObYZgAAAIxJREFUKJFlj9EJAjAMREN1gXy4gf0vZAGhOoCQ7L+KNpWkZ+6vD+71QrRzJ0yzxz+YA0A3LUCwYTYLGNAwlDgQaDBImr35dkq6Ay1ADsUCKQkworGBFiC5W/mV5yywhoVk7TayPMeBZ0uaZWYCtpB4w7/9SQBIKDgkp9MlHYAWIHR9nplfq2CILvAeH0wjUtKxjmmsAAAAAElFTkSuQmCC"
      />`:this.icon===`question`?y` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAAD1BMVEX///////8AAP/AwMAAAACA2A1yAAAAAXRSTlMAQObYZgAAAIJJREFUeNqtk8EKwyAUBLPu/v83F5LQTacWC8lcPMyoCM/tOZIy1brwnUQg0+3jhIdE9S0UBoNBDI9AsXlB1500OIwY2NdA9Q2MYNQ3gF8HWgSaBKWeQWHAO+C9fRR4wz8Bx6k+9fOJ8s7PmawveUtoHHLKeiaBBkex+l8IiO2bBXkBpqwEhmxT96QAAAAASUVORK5CYII="
      />`:this.icon===`error`?y` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAAD1BMVEUAAAD/AAD///+AAACAgICtm8JGAAAAAXRSTlMAQObYZgAAAKNJREFUeNp1UcENxCAMi0QXMExQJrgqDIDU7D/TKSRQLtX5FRsbEkKkSMz8oQd8ASi8eIJhetLlQnFlcqD8BFZoF5on8mAnULoZ6gkgV8skLbWuKjd31NPV1sejSoZBLxldVAU2IVczoIj36Yb/wivyXCrxWYmNSWxdwnCth/Glhw96C+GT1bCvoZlA9wqILebwVYobiI6bmdvDicSw7f+Qef4FegMs5RkDsM0AAAAASUVORK5CYII="
      />`:y``}getDialogLayout(){if(this.layout===`ok`)return y` <paint-button
        @click="${()=>this.onClose(`ok`)}"
        tabindex="0"
        >OK
      </paint-button>`;if(this.layout===`yes-no-cancel`)return y`
        <paint-button @click="${()=>this.onClose(`yes`)}" tabindex="0"
          >${k(`Yes`,`Y`)}
        </paint-button>
        <paint-button @click="${()=>this.onClose(`no`)}" tabindex="0"
          >${k(`No`,`N`)}
        </paint-button>
        <paint-button @click="${()=>this.onClose(`cancel`)}" tabindex="0"
          >Cancel
        </paint-button>
      `;throw Error(`Unsupported Layout.`)}onClose(e){this.dispatchEvent(new CustomEvent(`close`,{detail:e}))}};D([T({type:String})],B.prototype,`prompt`,void 0),D([T({type:String})],B.prototype,`title`,void 0),D([T({type:String})],B.prototype,`icon`,void 0),D([T({type:String})],B.prototype,`layout`,void 0),D([He(`paint-window`)],B.prototype,`window`,void 0),B=D([w(`paint-dialog-message-box`)],B);var ir,ar=ir=class extends C{static get styles(){return o`
      :host {
        border: 1px solid var(--button-face);
        border-right-color: var(--button-darker);
        border-bottom-color: var(--button-darker);
        background-color: var(--button-face);
        display: flex;
        position: absolute;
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
      }

      :host[tool] div.title-bar {
        height: 15px;
        font-size: 9px;
        /* TODO: More stuff */
      }

      div.title-bar span.title {
        flex: 1;
      }

      paint-window-title-bar-button:last-of-type {
        margin-left: 2px;
      }
    `}constructor(){super(),this.caption=``,this.help=!1,this.close=!1,this.position={x:100,y:50},this.mousePosition=null,this.pointerMoveListener=this.onPointerMove.bind(this),this.pointerUpListener=this.onPointerUp.bind(this),document.addEventListener(`pointermove`,this.pointerMoveListener),document.addEventListener(`pointerup`,this.pointerUpListener),this.moveWindow()}render(){return y`
      <div class="wrapper">
        <div class="title-bar" @pointerdown="${this.onPointerDown}">
          <span class="title">${this.caption}</span>
          ${this.help?y`<paint-window-title-bar-button
                help
              ></paint-window-title-bar-button>`:``}
          ${this.close?y`<paint-window-title-bar-button
                close
                @click="${this.onClose}"
              ></paint-window-title-bar-button>`:``}
        </div>
        <div class="content">
          <slot></slot>
        </div>
      </div>
    `}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointermove`,this.pointerMoveListener),document.removeEventListener(`pointerup`,this.pointerUpListener)}onPointerDown({clientX:e,clientY:t}){this.mousePosition={clientX:e,clientY:t}}onPointerMove({clientX:e,clientY:t}){if(this.mousePosition){e=ir.clamp(e,0,innerWidth),t=ir.clamp(t,0,innerHeight);let n=e-this.mousePosition.clientX,r=t-this.mousePosition.clientY;this.position.x=this.position.x+n,this.position.y=this.position.y+r,this.mousePosition={clientX:e,clientY:t},this.moveWindow()}}static clamp(e,t,n){return Math.min(Math.max(e,t),n)}onPointerUp(){this.mousePosition=null}center(){let{width:e,height:t}=this.getBoundingClientRect();this.position={x:(innerWidth-e)/2,y:(innerHeight-t)/2},this.moveWindow()}moveWindow(){this.style.transform=`translate(${this.position.x}px, ${this.position.y}px)`}onClose(){this.dispatchEvent(new CustomEvent(`close`,{bubbles:!0,composed:!0}))}};D([T({type:String})],ar.prototype,`caption`,void 0),D([T({type:Boolean})],ar.prototype,`help`,void 0),D([T({type:Boolean})],ar.prototype,`close`,void 0),ar=ir=D([w(`paint-window`)],ar);var or=class extends C{static get styles(){return o`
      :host {
        box-sizing: border-box;
        width: 16px;
        height: 14px;
        border: 1px solid var(--button-light);
        border-bottom-color: var(--button-darker);
        border-right-color: var(--button-darker);
        background-color: var(--button-face);
        color: var(--button-text);
      }

      div.wrapper {
        box-sizing: border-box;
        height: 12px;
        border: 1px solid transparent;
        border-bottom-color: var(--button-dark);
        border-right-color: var(--button-dark);
        display: flex;
        justify-content: center;
      }

      :host(:active:hover) {
        border: 1px solid var(--button-darker);
        border-bottom-color: var(--button-light);
        border-right-color: var(--button-light);
      }

      :host(:active:hover) div.wrapper {
        border: 1px solid var(--canvas);
        border-bottom-color: transparent;
        border-right-color: transparent;
      }

      :host(:active:hover) svg {
        margin: 1px 0 0 1px;
      }

      path {
        fill: currentColor;
      }
    `}constructor(){super(),this.help=!1,this.close=!1,this.addEventListener(`pointerdown`,e=>{e.stopPropagation()})}render(){return y` <div class="wrapper">${this.getButton()}</div> `}getButton(){if(this.help)return y`
        <svg viewBox="0 0 6 9" width="6" height="9">
          <path d="M0,1h1V0h4v1h1v2H5v1H4v2H2V4h1V3h1V1H2v2H0V1z" />
          <path d="M2,7h2v2H2V7z" />
        </svg>
      `;if(this.close)return y`
        <svg viewBox="0 0 8 9" width="8" height="9">
          <path
            d="M0,1h2v1h1v1h2V2h1V1h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V7H5V6H3v1H2v1H0V7h1V6h1V5h1V4H2V3H1V2H0V1z"
          />
        </svg>
      `}};D([T({type:Boolean})],or.prototype,`help`,void 0),D([T({type:Boolean})],or.prototype,`close`,void 0),or=D([w(`paint-window-title-bar-button`)],or);var sr=typeof navigator<`u`&&navigator.userAgent.toLowerCase().indexOf(`firefox`)>0;function cr(e,t,n,r){e.addEventListener?e.addEventListener(t,n,r):e.attachEvent&&e.attachEvent(`on${t}`,n)}function V(e,t,n,r){e&&(e.removeEventListener?e.removeEventListener(t,n,r):e.detachEvent&&e.detachEvent(`on${t}`,n))}function lr(e,t){let n=t.slice(0,t.length-1),r=[];for(let t=0;t<n.length;t++)r.push(e[n[t].toLowerCase()]);return r}function ur(e){typeof e!=`string`&&(e=``),e=e.replace(/\s/g,``);let t=e.split(`,`),n=t.lastIndexOf(``);for(;n>=0;)t[n-1]+=`,`,t.splice(n,1),n=t.lastIndexOf(``);return t}function dr(e,t){let n=e.length>=t.length?e:t,r=e.length>=t.length?t:e,i=!0;for(let e=0;e<n.length;e++)r.indexOf(n[e])===-1&&(i=!1);return i}function fr(e,t,n){let r=e.keyCode||e.which||e.charCode;if(r&&e.code&&/^Numpad/.test(e.code))return e.code===`NumpadEnter`&&`num_enter`in t?t.num_enter:r;if(e.key){let r=e.key.toLowerCase();if(r in t)return t[r];if(r in n)return n[r];if(/^[0-9]$/.test(e.key))return e.key.charCodeAt(0);if(/^[a-z]$/i.test(e.key))return e.key.toUpperCase().charCodeAt(0)}return e.code&&/^Key[A-Z]$/.test(e.code)&&(r=e.code.charCodeAt(3)),r}var H={backspace:8,"⌫":8,tab:9,clear:12,enter:13,"↩":13,return:13,esc:27,escape:27,space:32,left:37,up:38,right:39,down:40,arrowup:38,arrowdown:40,arrowleft:37,arrowright:39,del:46,delete:46,ins:45,insert:45,home:36,end:35,pageup:33,pagedown:34,capslock:20,num_0:96,num_1:97,num_2:98,num_3:99,num_4:100,num_5:101,num_6:102,num_7:103,num_8:104,num_9:105,num_multiply:106,num_add:107,num_enter:108,num_subtract:109,num_decimal:110,num_divide:111,"⇪":20,",":188,".":190,"/":191,"`":192,"-":sr?173:189,"=":sr?61:187,";":sr?59:186,"'":222,"{":219,"}":221,"[":219,"]":221,"\\":220},U={"⇧":16,shift:16,"⌥":18,alt:18,option:18,"⌃":17,ctrl:17,control:17,"⌘":91,cmd:91,meta:91,command:91},pr={16:`shiftKey`,18:`altKey`,17:`ctrlKey`,91:`metaKey`,shiftKey:16,ctrlKey:17,altKey:18,metaKey:91},W={16:!1,18:!1,17:!1,91:!1},G={};for(let e=1;e<20;e++)H[`f${e}`]=111+e;var K=[],mr=new Map,hr=new WeakMap,gr=null,q=null,_r=null,vr=`all`,J=new Map,Y=e=>H[e.toLowerCase()]||U[e.toLowerCase()]||e.toUpperCase().charCodeAt(0),yr=e=>Object.keys(H).find(t=>H[t]===e),br=e=>Object.keys(U).find(t=>U[t]===e),xr=e=>{vr=e||`all`},Sr=()=>vr||`all`,Cr=()=>K.slice(0),wr=()=>K.map(e=>yr(e)||br(e)||String.fromCharCode(e)),Tr=()=>{let e=[];return Object.keys(G).forEach(t=>{G[t].forEach(({key:t,scope:n,mods:r,shortcut:i,splitKey:a})=>{e.push({scope:n,shortcut:i,mods:r,keys:t.split(a).map(e=>Y(e))})})}),e},Er=e=>{let t=e.composedPath&&e.composedPath()[0]||e.target||e.srcElement,{tagName:n}=t,r=!0,i=n===`INPUT`&&![`checkbox`,`radio`,`range`,`button`,`file`,`reset`,`submit`,`color`].includes(t.type);return(t.isContentEditable||(i||n===`TEXTAREA`||n===`SELECT`)&&!t.readOnly)&&(r=!1),r},Dr=e=>(typeof e==`string`&&(e=Y(e)),K.indexOf(e)!==-1),Or=(e,t)=>{let n,r;e||=Sr();for(let t in G)if(Object.prototype.hasOwnProperty.call(G,t))for(n=G[t],r=0;r<n.length;)n[r].scope===e?n.splice(r,1).forEach(({element:e})=>Lr(e)):r++;Sr()===e&&xr(t||`all`)};function kr(){mr.clear()}function Ar(e){let t=hr.get(e);if(t!==void 0)return t;let n=e.code,r=n?mr.get(n):void 0,i=r===void 0?fr(e,H,U):r;return hr.set(e,i),i}function jr(e){let t=Ar(e);e.key&&e.key.toLowerCase()===`capslock`&&(t=Y(e.key));let n=K.indexOf(t);if(n>=0&&K.splice(n,1),e.key&&e.key.toLowerCase()===`meta`?(K.splice(0,K.length),kr()):e.code&&mr.delete(e.code),(t===93||t===224)&&(t=91),t in W){W[t]=!1;for(let e in U)U[e]===t&&(X[e]=!1)}}var Mr=(e,...t)=>{if(e===void 0)Object.keys(G).forEach(e=>{Array.isArray(G[e])&&G[e].forEach(e=>Nr(e)),delete G[e]}),Lr(null);else if(Array.isArray(e))e.forEach(e=>{e.key&&Nr(e)});else if(typeof e==`object`)e.key&&Nr(e);else if(typeof e==`string`){let[n,r]=t;typeof n==`function`&&(r=n,n=``),Nr({key:e,scope:n,method:r,splitKey:`+`})}},Nr=({key:e,scope:t,method:n,splitKey:r=`+`})=>{ur(e).forEach(e=>{let i=e.split(r),a=i[i.length-1],o=a===`*`?`*`:Y(a);if(!G[o])return;t||=Sr();let s=i.map(Y),c=[];G[o]=G[o].filter(e=>{let r=(!n||e.method===n)&&e.scope===t&&dr(e.key.split(e.splitKey).map(Y),s);return r&&c.push(e.element),!r}),c.forEach(e=>Lr(e))})};function Pr(e,t,n,r,i,a){if(t.element!==r)return;let o,s=t.mods.length===0&&t.key.split(t.splitKey).length===1&&Y(t.key)in W;if(t.scope===n||t.scope===`all`){o=t.mods.length>0;for(let e in a)Object.prototype.hasOwnProperty.call(a,e)&&(!a[e]&&t.mods.indexOf(+e)>-1||a[e]&&t.mods.indexOf(+e)===-1)&&(o=!1);(t.mods.length===0&&(s||!a[16]&&!a[18]&&!a[17]&&!a[91])||o||t.shortcut===`*`)&&(t.keys=[],t.keys=t.keys.concat(i),t.method(e,t)===!1&&(e.preventDefault?e.preventDefault():e.returnValue=!1,e.stopPropagation&&e.stopPropagation(),e.cancelBubble&&=!0))}}function Fr(e,t){let n=G[`*`],r=Ar(e);if(e.key&&e.key.toLowerCase()===`capslock`||!(X.filter||Er).call(this,e))return;if((r===93||r===224)&&(r=91),e.type===`keydown`&&e.code&&r!==229&&!mr.has(e.code)&&mr.set(e.code,r),K.indexOf(r)===-1&&r!==229&&K.push(r),[`metaKey`,`ctrlKey`,`altKey`,`shiftKey`].forEach(t=>{let n=pr[t];e[t]&&K.indexOf(n)===-1?K.push(n):!e[t]&&K.indexOf(n)>-1?K.splice(K.indexOf(n),1):t===`metaKey`&&e[t]&&(K=K.filter(e=>e in pr||e===r))}),r in W){W[r]=!0;for(let t in U)Object.prototype.hasOwnProperty.call(U,t)&&(X[t]=e[pr[U[t]]]);if(!n&&!(r in G))return}for(let t in W)Object.prototype.hasOwnProperty.call(W,t)&&(W[t]=e[pr[t]]);e.getModifierState&&(!e.altKey||e.ctrlKey)&&e.getModifierState(`AltGraph`)&&(K.indexOf(17)===-1&&K.push(17),K.indexOf(18)===-1&&K.push(18),W[17]=!0,W[18]=!0);let i=e.type===`keyup`?K.slice():K,a=W;if(e.type===`keyup`){a={};for(let e in W)Object.prototype.hasOwnProperty.call(W,e)&&(a[e]=W[e])}e.type===`keyup`&&r in W&&(i.indexOf(r)===-1&&i.push(r),a[r]=!0),e.type===`keyup`&&jr(e);let o=Sr();if(n)for(let r=0;r<n.length;r++)(e.type===`keydown`&&n[r].keydown||e.type===`keyup`&&n[r].keyup)&&Pr(e,n[r],o,t,i,a);if(!(r in G))return;let s=G[r],c=s.length;for(let n=0;n<c;n++)if((e.type===`keydown`&&s[n].keydown||e.type===`keyup`&&s[n].keyup)&&s[n].key){let r=s[n],{splitKey:c}=r,l=r.key.split(c),u=[];for(let e=0;e<l.length;e++)u.push(Y(l[e]));u.sort().join(``)===i.slice().sort().join(``)&&Pr(e,r,o,t,i,a)}}var X=function e(t,n,r){K=[],kr();let i=ur(t),a=[],o=`all`,s=document,c=0,l=!1,u=!0,d=`+`,f=!1,p=!1;if(r===void 0&&typeof n==`function`&&(r=n),Object.prototype.toString.call(n)===`[object Object]`){let e=n;e.scope&&(o=e.scope),e.element&&(s=e.element),e.keyup&&(l=e.keyup),e.keydown!==void 0&&(u=e.keydown),e.capture!==void 0&&(f=e.capture),typeof e.splitKey==`string`&&(d=e.splitKey),e.single===!0&&(p=!0)}for(typeof n==`string`&&(o=n),p&&Mr({key:t,scope:o,splitKey:d});c<i.length;c++){let e=i[c].split(d);a=[],e.length>1&&(a=lr(U,e));let t=e[e.length-1];t=t===`*`?`*`:Y(t),t in G||(G[t]=[]),G[t].push({keyup:l,keydown:u,scope:o,mods:a,shortcut:i[c],method:r,key:i[c],splitKey:d,element:s})}if(s!==void 0&&typeof window<`u`){if(!J.has(s)){let e=(e=window.event)=>Fr(e,s),t=(e=window.event)=>{Fr(e,s),jr(e)};J.set(s,{keydownListener:e,keyupListenr:t,capture:f}),cr(s,`keydown`,e,f),cr(s,`keyup`,t,f)}if(!gr){let t=t=>{if(t.target===window){K=[],kr();for(let e in W)W[e]=!1;for(let t in U)e[t]=!1}};gr={listener:t,capture:f},cr(window,`focus`,t,f),cr(window,`blur`,t,f)}if(!q&&typeof document<`u`){let t=()=>{K=[],kr();for(let e in W)W[e]=!1;for(let t in U)e[t]=!1},n=t,r=t;document.addEventListener(`fullscreenchange`,n),document.addEventListener(`webkitfullscreenchange`,r),q={fullscreen:n,webkit:r}}_r||(_r=()=>{K=[],kr();for(let e in W)W[e]=!1;for(let t in U)e[t]=!1},cr(window,`afterprint`,_r))}};function Ir(e,t=`all`){let n=K,r={};for(let e in W)r[e]=W[e];let i={};for(let e in U)i[e]=X[e];let a=Object.values(G).flat(),o=a.find(n=>n.scope===t&&n.shortcut===e)||a.find(e=>e.scope===t&&e.shortcut===`*`),s=e.split(o?o.splitKey:`+`),c=s[s.length-1],l=Y(c),u=/^[a-z]$/i.test(c)?`Key${c.toUpperCase()}`:/^[0-9]$/.test(c)?`Digit${c}`:``;try{K=s.map(Y);for(let e in W)W[e]=K.indexOf(Number(e))!==-1;for(let e in U)X[e]=W[U[e]];Object.keys(G).forEach(n=>{G[n].filter(n=>n.scope===t&&(n.shortcut===e||n.shortcut===`*`)).forEach(e=>{if(e&&typeof e.method==`function`){let t;try{t=document.createEvent(`KeyboardEvent`)}catch{t=document.createEvent(`Event`)}t.initKeyboardEvent?t.initKeyboardEvent(`keydown`,!1,!0,window,c,0,W[17],W[18],W[16],W[91]):t.initEvent(`keydown`,!1,!0),Object.defineProperties(t,{key:{value:c},code:{value:u},keyCode:{value:l},which:{value:l},target:{value:e.element},ctrlKey:{value:W[17]},altKey:{value:W[18]},shiftKey:{value:W[16]},metaKey:{value:W[91]}}),e.keys=K.slice(0),e.method(t,e)}})})}finally{K=n;for(let e in W)W[e]=r[e];for(let e in U)X[e]=i[e]}}function Lr(e){let t=Object.values(G).flat(),n=t.findIndex(({element:t})=>t===e);if(t.length<=0||J.size<=0){if(Array.from(J.keys()).forEach(e=>{let{keydownListener:t,keyupListenr:n,capture:r}=J.get(e)||{};t&&n&&(V(e,`keyup`,n,r),V(e,`keydown`,t,r),J.delete(e))}),J.clear(),Object.keys(G).forEach(e=>delete G[e]),gr){let{listener:e,capture:t}=gr;V(window,`focus`,e,t),V(window,`blur`,e,t),gr=null}q&&typeof document<`u`&&(document.removeEventListener(`fullscreenchange`,q.fullscreen),document.removeEventListener(`webkitfullscreenchange`,q.webkit),q=null),_r&&=(V(window,`afterprint`,_r),null)}else if(n<0&&e){let{keydownListener:t,keyupListenr:n,capture:r}=J.get(e)||{};t&&n&&(V(e,`keyup`,n,r),V(e,`keydown`,t,r),J.delete(e))}}var Rr={getPressedKeyString:wr,setScope:xr,getScope:Sr,deleteScope:Or,getPressedKeyCodes:Cr,getAllKeyCodes:Tr,isPressed:Dr,filter:Er,trigger:Ir,unbind:Mr,keyMap:H,modifier:U,modifierMap:pr};for(let e in Rr){let t=e;Object.prototype.hasOwnProperty.call(Rr,t)&&(X[t]=Rr[t])}if(typeof window<`u`){let e=window.hotkeys;X.noConflict=t=>(t&&window.hotkeys===X&&(window.hotkeys=e),X),window.hotkeys=X}var zr=2,Br={NumpadAdd:1,NumpadSubtract:-1},Vr={"+":1,"-":-1};function Hr(e){return e.ctrlKey||e.altKey||e.metaKey||Gr(e)?0:e.code.startsWith(`Numpad`)?e.shiftKey?0:Br[e.code]??0:Vr[e.key]??0}function Ur(e,t){let{tool:n,brush:r}=e,i=(e,n=1)=>Math.max(n,e+t);switch(n.size){case`line-width`:return e.lineWidth=i(e.lineWidth),!0;case`pencil`:return e.pencilSize=i(e.pencilSize),!0;case`brush`:return e.brush={...r,size:i(r.size)},!0;case`eraser`:return e.eraserSize=i(e.eraserSize),!0;case`airbrush`:return e.airbrushSize=i(e.airbrushSize,zr),!0;default:return!1}}function Wr(e){let{tool:t,brush:n}=e;switch(t.size){case`line-width`:return`${e.lineWidth}`;case`pencil`:return`${e.pencilSize}`;case`brush`:return`${n.type} ${n.size}`;case`eraser`:return`${e.eraserSize}`;case`airbrush`:return`${e.airbrushSize}`;default:return``}}function Gr(e){let[t]=e.composedPath();return[`INPUT`,`TEXTAREA`,`SELECT`].includes(t?.tagName??``)||t?.isContentEditable===!0}function Kr(e){e.magnifierSize!==1&&e.tool.instance instanceof An&&(e.tool=e.previousEditingTool,e.text.active=!1,R(e))}function Z(e){let t=Je(e);t.tool.instance?.onFinish?.(t)&&t.history?.commit()}function qr(e){let t=Je(e);t.tool.instance?.onCancel?.(t)}var Jr=(()=>{if(typeof self>`u`)return!1;if(`top`in self&&self!==top)try{top.window.document._=0}catch{return!1}return`showOpenFilePicker`in self})(),Yr=Jr?Promise.resolve().then(function(){return ei}):Promise.resolve().then(function(){return ai});async function Xr(...e){return(await Yr).default(...e)}Jr?Promise.resolve().then(function(){return ri}):Promise.resolve().then(function(){return oi});var Zr=Jr?Promise.resolve().then(function(){return ii}):Promise.resolve().then(function(){return si});async function Qr(...e){return(await Zr).default(...e)}var $r=async e=>{let t=await e.getFile();return t.handle=e,t},ei={__proto__:null,default:async(e=[{}])=>{Array.isArray(e)||(e=[e]);let t=[];e.forEach((e,n)=>{t[n]={description:e.description||`Files`,accept:{}},e.mimeTypes?e.mimeTypes.map(r=>{t[n].accept[r]=e.extensions||[]}):t[n].accept[`*/*`]=e.extensions||[]});let n=await window.showOpenFilePicker({id:e[0].id,startIn:e[0].startIn,types:t,multiple:e[0].multiple||!1,excludeAcceptAllOption:e[0].excludeAcceptAllOption||!1}),r=await Promise.all(n.map($r));return e[0].multiple?r:r[0]}};function ti(e){function t(e){if(Object(e)!==e)return Promise.reject(TypeError(e+` is not an object.`));var t=e.done;return Promise.resolve(e.value).then(function(e){return{value:e,done:t}})}return ti=function(e){this.s=e,this.n=e.next},ti.prototype={s:null,n:null,next:function(){return t(this.n.apply(this.s,arguments))},return:function(e){var n=this.s.return;return n===void 0?Promise.resolve({value:e,done:!0}):t(n.apply(this.s,arguments))},throw:function(e){var n=this.s.return;return n===void 0?Promise.reject(e):t(n.apply(this.s,arguments))}},new ti(e)}var ni=async(e,t,n=e.name,r)=>{let i=[],a=[];var o,s=!1,c=!1;try{for(var l,u=function(e){var t,n,r,i=2;for(typeof Symbol<`u`&&(n=Symbol.asyncIterator,r=Symbol.iterator);i--;){if(n&&(t=e[n])!=null)return t.call(e);if(r&&(t=e[r])!=null)return new ti(t.call(e));n=`@@asyncIterator`,r=`@@iterator`}throw TypeError(`Object is not async iterable`)}(e.values());s=!(l=await u.next()).done;s=!1){let o=l.value,s=`${n}/${o.name}`;o.kind===`file`?a.push(o.getFile().then(t=>(t.directoryHandle=e,t.handle=o,Object.defineProperty(t,"webkitRelativePath",{configurable:!0,enumerable:!0,get:()=>s})))):o.kind!==`directory`||!t||r&&r(o)||i.push(ni(o,t,s,r))}}catch(e){c=!0,o=e}finally{try{s&&u.return!=null&&await u.return()}finally{if(c)throw o}}return[...(await Promise.all(i)).flat(),...await Promise.all(a)]},ri={__proto__:null,default:async(e={})=>{e.recursive=e.recursive||!1,e.mode=e.mode||`read`;let t=await window.showDirectoryPicker({id:e.id,startIn:e.startIn,mode:e.mode});return(await(await t.values()).next()).done?[t]:ni(t,e.recursive,void 0,e.skipDirectory)}},ii={__proto__:null,default:async(e,t=[{}],n=null,r=!1,i=null)=>{Array.isArray(t)||(t=[t]),t[0].fileName=t[0].fileName||`Untitled`;let a=[],o=null;if(e instanceof Blob&&e.type?o=e.type:e.headers&&e.headers.get(`content-type`)&&(o=e.headers.get(`content-type`)),t.forEach((e,t)=>{a[t]={description:e.description||`Files`,accept:{}},e.mimeTypes?(t===0&&o&&e.mimeTypes.push(o),e.mimeTypes.map(n=>{a[t].accept[n]=e.extensions||[]})):o?a[t].accept[o]=e.extensions||[]:a[t].accept[`*/*`]=e.extensions||[]}),n)try{await n.getFile()}catch(e){if(n=null,r)throw e}let s=n||await window.showSaveFilePicker({suggestedName:t[0].fileName,id:t[0].id,startIn:t[0].startIn,types:a,excludeAcceptAllOption:t[0].excludeAcceptAllOption||!1});!n&&i&&i(s);let c=await s.createWritable();return`stream`in e?(await e.stream().pipeTo(c),s):`body`in e?(await e.body.pipeTo(c),s):(await c.write(await e),await c.close(),s)}},ai={__proto__:null,default:async(e=[{}])=>(Array.isArray(e)||(e=[e]),new Promise((t,n)=>{let r=document.createElement(`input`);r.type=`file`;let i=[...e.map(e=>e.mimeTypes||[]),...e.map(e=>e.extensions||[])].join();r.multiple=e[0].multiple||!1,r.accept=i||``,r.style.display=`none`,document.body.append(r),r.addEventListener(`cancel`,()=>{r.remove(),n(new DOMException(`The user aborted a request.`,`AbortError`))}),r.addEventListener(`change`,()=>{r.remove(),t(r.multiple?Array.from(r.files):r.files[0])}),`showPicker`in HTMLInputElement.prototype?r.showPicker():r.click()}))},oi={__proto__:null,default:async(e=[{}])=>(Array.isArray(e)||(e=[e]),e[0].recursive=e[0].recursive||!1,new Promise((t,n)=>{let r=document.createElement(`input`);r.type=`file`,r.webkitdirectory=!0,r.style.display=`none`,document.body.append(r),r.addEventListener(`cancel`,()=>{r.remove(),n(new DOMException(`The user aborted a request.`,`AbortError`))}),r.addEventListener(`change`,()=>{r.remove();let n=Array.from(r.files);e[0].recursive?e[0].recursive&&e[0].skipDirectory&&(n=n.filter(t=>t.webkitRelativePath.split(`/`).slice(1,-1).every(t=>!e[0].skipDirectory({name:t,kind:`directory`})))):n=n.filter(e=>e.webkitRelativePath.split(`/`).length===2),t(n)}),`showPicker`in HTMLInputElement.prototype?r.showPicker():r.click()}))},si={__proto__:null,default:async(e,t={})=>{Array.isArray(t)&&(t=t[0]);let n=document.createElement(`a`),r=e;`body`in e&&(r=await async function(e,t){let n=e.getReader(),r=new ReadableStream({start:e=>async function t(){return n.read().then(({done:n,value:r})=>{if(!n)return e.enqueue(r),t();e.close()})}()}),i=await new Response(r).blob();return n.releaseLock(),new Blob([i],{type:t})}(e.body,e.headers.get(`content-type`))),n.download=t.fileName||`Untitled`,n.href=URL.createObjectURL(await r);let i=()=>{typeof a==`function`&&a()},a=t.legacySetup&&t.legacySetup(i,()=>a(),n);return n.addEventListener(`click`,()=>{setTimeout(()=>URL.revokeObjectURL(n.href),3e4),i()}),n.click(),null}};function ci(e){return new Promise((t,n)=>{e.toBlob(e=>{e?t(e):n(`Blob callback returned null!`)})})}var li=/\.png$/i,ui=/\.(apng|avif|bmp|dib|gif|ico|jfif|jpe?g|svg|tiff?|webp)$/i;function di(e){return li.test(e)}function fi(e){return di(e)?e:`${e.replace(ui,``)}.png`}function pi(e,t,{document:n,element:r}){n.handle=e,n.title=t,j(r)}var mi=class{async execute(e){if(!e.canvas)return;Z(e);let t=await Qr(await ci(e.canvas),{fileName:fi(e.document.title),extensions:[`.png`],description:`PNG files`});t&&pi(t,t.name,e)}},hi=class{async execute(e){Z(e),e.canvas&&e.document.handle?await Qr(await ci(e.canvas),void 0,e.document.handle):await new mi().execute(e)}};function gi(e){let{document:t}=e;return!t.closing&&t.dirty}async function _i(e){if(!gi(e))return;let t=await O(`Save changes to ${e.document.title}?`,`warning`,`Paint`,`yes-no-cancel`);if(t!==`yes`&&t!==`no`)throw Error(`User cancelled operation.`);t===`yes`&&await new hi().execute(e)}function vi(e,t){return Number.isInteger(e)&&Number.isInteger(t)&&e>0&&t>0&&e<=16384&&t<=16384&&e*t<=67108864}async function yi(){await O(`There is not enough memory or resources to complete operation.
Close some programs, and then try again.`,`error`,`Paint`)}function bi(e){return`createImageBitmap`in self?createImageBitmap(e):new Promise(t=>{let n=new Image;n.onload=()=>{URL.revokeObjectURL(n.src),t(n)},n.src=URL.createObjectURL(e)})}var xi=[137,80,78,71,13,10,26,10],Si=[73,72,68,82];function Ci(e){if(e.length<24||!wi(e,0,xi)||!wi(e,12,Si))return;let t=new DataView(e.buffer,e.byteOffset,e.length),n=t.getUint32(16),r=t.getUint32(20);return n>0&&r>0?{width:n,height:r}:void 0}function wi(e,t,n){return n.every((n,r)=>e[t+r]===n)}async function Ti(e,{canvas:t,previewCanvas:n,context:r}){let i=await e.slice(0,24).arrayBuffer(),a=Ci(new Uint8Array(i));a&&!vi(a.width,a.height)&&await Ei();let o=await bi(e);vi(o.width,o.height)||(`close`in o&&o.close(),await Ei()),t&&n&&r&&(t.width=n.width=o.width,t.height=n.height=o.height,r.fillStyle=`white`,r.fillRect(0,0,o.width,o.height),r.drawImage(o,0,0))}async function Ei(){throw await yi(),Error(`The image exceeds the supported bitmap size.`)}async function Di(e,t,n){Z(n);try{await _i(n)}catch{return}let r=t?await t.getFile():e;await Ti(r,n),qr(n),n.history?.clear(),n.history?.commit(),n.document.dirty=!1,pi(di(r.name)?t:void 0,r.name,n)}function Oi(e){`launchQueue`in window&&window.launchQueue.setConsumer(async t=>{let[n]=t.files;n&&await Di(await n.getFile(),n,e)})}var ki=class{constructor(e){this.drawingContext=e,this.stack=[],this.stackPointer=-1}clear(){this.stack.length=0,this.stackPointer=-1}commit(){this.drawingContext.document.dirty=!0,this.stack.splice(this.stackPointer+1),this.stack.length===4&&this.stack.shift();let{canvas:e,context:t}=this.drawingContext,n=e?.width??0,r=e?.height??0,i=t?.getImageData(0,0,n,r);if(r&&n&&i){let e=this.stack.push({height:r,width:n,imageData:i});this.stackPointer=e-1}j(this.drawingContext.element)}undo(){if(!this.canUndo())throw Error(`No actions to undo.`);this.stackPointer--,this.restoreEntry()}redo(){if(!this.canRedo())throw Error(`No actions to redo.`);this.stackPointer++,this.restoreEntry()}restoreEntry(){let{height:e,width:t,imageData:n}=this.stack[this.stackPointer],{canvas:r,previewCanvas:i,context:a}=this.drawingContext;r&&i&&a&&(r.height=i.height=e,r.width=i.width=t,a.putImageData(n,0,0)),j(this.drawingContext.element)}canUndo(){return this.stackPointer>0}canRedo(){return this.stackPointer>=0&&this.stackPointer<this.stack.length-1}};function Ai(e){return e=e.replace(/(Ctrl\+(\S+))/g,`$1,⌘+$2`),e=e.replace(/Shft/g,`shift`),e=e.replace(/PgUp/g,`pageup`),e=e.replace(/PgDn/g,`pagedown`),e}function ji(e){e.addEventListener(`dragover`,e=>{e.preventDefault()}),e.addEventListener(`drop`,async t=>{t.preventDefault();let{drawingContext:n}=e,r=[...t.dataTransfer?.items??[]].filter(({kind:e})=>e===`file`);for(let e of r){let t=await e.getAsFileSystemHandle();if(t&&Mi(t)){await Di(await t.getFile(),t,n);return}}})}function Mi(e){return e.kind===`file`}var Ni=class{canExecute({selection:e}){return!!e}execute(e){if(e.selection&&e.context){e.context.fillStyle=e.colors.secondary;let{x:t,y:n,width:r,height:i}=e.selection;e.context.fillRect(t,n,r,i),e.selection=null}}};async function Pi(e,{x:t,y:n,width:r,height:i}){let a=e.getImageData(t,n,r,i),o=document.createElement(`canvas`);return o.width=r,o.height=i,o.getContext(`2d`)?.putImageData(a,0,0),ci(o)}var Fi=class{canExecute({selection:e}){return`write`in navigator.clipboard&&!!e}async execute({context:e,selection:t}){e&&t&&await navigator.clipboard.write([new ClipboardItem({"image/png":Pi(e,t)})])}},Ii=class{canExecute({selection:e}){return!!e}async execute({context:e,selection:t}){e&&t&&await Qr(await Pi(e,t))}},Li=class{constructor(){this.copy=new Fi,this.clearSelection=new Ni}canExecute(e){return this.copy.canExecute(e)&&this.clearSelection.canExecute(e)}async execute(e){await this.copy.execute(e),this.clearSelection.execute(e)}};function Ri({canvas:e,context:t,colors:n,history:r},i=!0){e&&t&&r&&(t.fillStyle=n.secondary,t.fillRect(0,0,e.width,e.height),i&&r.commit())}async function zi(e,t){let{canvas:n,context:r,previewCanvas:i,history:a}=t;if(n&&r&&i){if(Z(t),e.width>n.width||e.height>n.height){let a=await O(`The image in the clipboard is larger than the bitmap.
Would you like the bitmap enlarged?`,`question`,`Paint`,`yes-no-cancel`);if(a!==`yes`&&a!==`no`)return;if(a===`yes`){let a=Math.max(e.width,n.width),o=Math.max(e.height,n.height);if(!vi(a,o)){await yi();return}let s=r.getImageData(0,0,n.width,n.height);n.width=i.width=a,n.height=i.height=o,Ri(t,!1),r.putImageData(s,0,0)}}r.drawImage(e,0,0),a?.commit()}}var Bi=class{canExecute(){return!!navigator.clipboard?.read}async execute(e){let t=await navigator.clipboard.read();for(let n of t)try{for(let t of n.types)t.match(/^image\//)&&await zi(await bi(await n.getType(t)),e)}catch(e){console.error(`Clipboard API paste error`,e)}}},Vi=class{async execute(e){await zi(await bi(await Xr()),e)}},Hi=class{canExecute(e){return e?.history?.canRedo()??!1}execute(e){e&&(Z(e),e.history?.canRedo()&&e.history.redo())}},Ui=class{execute(e){if(e.canvas){let{width:t,height:n}=e.canvas;e.selection={x:0,y:0,width:t,height:n},j(e.element)}}},Wi={caption:`Edit`,mnemonic:`E`,helpText:``,entries:[{caption:`Undo`,mnemonic:`U`,shortcut:`Ctrl+Z`,helpText:`Undoes the last action.`,instance:new class{canExecute(e){return(e?.tool.instance?.isDrawing?.()??!1)||(e?.history?.canUndo()??!1)}execute(e){e?.tool.instance?.onCancel?.(e)||e?.history?.undo()}}},{caption:`Repeat`,mnemonic:`R`,shortcut:`F4`,helpText:`Redoes the previously undone action.`,instance:new Hi},{separator:!0},{caption:`Cut`,mnemonic:`t`,shortcut:`Ctrl+X`,helpText:`Cuts the selection and puts it on the Clipboard.`,instance:new Li},{caption:`Copy`,mnemonic:`C`,shortcut:`Ctrl+C`,helpText:`Copies the selection and puts it on the Clipboard.`,instance:new Fi},{caption:`Paste`,mnemonic:`P`,shortcut:`Ctrl+V`,helpText:`Inserts the contents of the Clipboard.`,instance:new Bi},{caption:`Clear Selection`,mnemonic:`l`,shortcut:`Del`,helpText:`Deletes the selection.`,instance:new Ni},{caption:`Select All`,mnemonic:`A`,shortcut:`Ctrl+L`,helpText:`Selects everything.`,instance:new Ui},{separator:!0},{caption:`Copy To…`,mnemonic:`o`,helpText:`Copies the selection to a file.`,instance:new Ii},{caption:`Paste From…`,mnemonic:`F`,helpText:`Pastes a file into the selection.`,instance:new Vi}]},Gi=class{async execute(e){try{await _i(e),e.document.closing=!0,window.close(),e.document.closing=window.closed}catch{}}},Ki=class{canExecute({selection:e}){return!e}execute(e){Z(e),Ri(e)}},qi=class{async execute(e){try{Z(e),await _i(e),qr(e),pi(void 0,`untitled`,e),e.palette=[...Xn],e.colors={...Yn},e.history?.clear(),new Ki().execute(e),e.document.dirty=!1}catch{}}},Ji=class{async execute(e){Z(e);let t=await Xr({extensions:[`.png`],description:`PNG Files`});await Di(t,t.handle,e)}},Yi=class{execute(e){Z(e),window.print()}},Xi=class{constructor(){this.fakePng=this.getFileFromPngBlob(new Blob,`fake.png`)}canExecute(){return!!navigator.canShare&&navigator.canShare({files:[this.fakePng]})}async execute(e){let{canvas:t,document:n}=e;if(t){let e=await ci(t);await navigator.share({files:[this.getFileFromPngBlob(e,`${n.title}.png`)],title:n.title})}}getFileFromPngBlob(e,t){return new File([e],t,{type:`image/png`})}},Zi={caption:`File`,mnemonic:`F`,helpText:``,entries:[{caption:`New`,mnemonic:`N`,shortcut:`Ctrl+N`,helpText:`Creates a new document.`,instance:new qi},{caption:`Open…`,mnemonic:`O`,shortcut:`Ctrl+O`,helpText:`Opens an existing document.`,instance:new Ji},{caption:`Save`,mnemonic:`S`,shortcut:`Ctrl+S`,helpText:`Saves the active document.`,instance:new hi},{caption:`Save As…`,mnemonic:`A`,helpText:`Saves the active document with a new name.`,instance:new mi},{separator:!0},{caption:`Print Preview`,mnemonic:`v`,helpText:`Displays full pages.`,instance:new Yi},{caption:`Page Setup…`,mnemonic:`t`,helpText:`Changes the page layout.`,instance:new Yi},{caption:`Print…`,mnemonic:`P`,shortcut:`Ctrl+P`,helpText:`Prints the active document and sets printing options.`,instance:new Yi},{separator:!0},{caption:`Send…`,mnemonic:`e`,helpText:`Sends a picture by using mail or fax.`,instance:new Xi},{separator:!0},{caption:`Set As Wallpaper (Tiled)`,mnemonic:`W`,helpText:`Tiles this bitmap as the desktop wallpaper.`,instance:null},{caption:`Set As Wallpaper (Centered)`,mnemonic:`l`,helpText:`Centers this bitmap as the desktop wallpaper.`,instance:null},{separator:!0},{caption:`Recent File`,instance:null,helpText:`Opens this document.`},{separator:!0},{caption:`Exit`,mnemonic:`x`,shortcut:`Alt+F4`,helpText:`Quits Paint.`,instance:new Gi}]},Qi={caption:`Help`,mnemonic:`H`,helpText:``,entries:[{caption:`Help Topics`,mnemonic:`H`,helpText:`Displays Help for the current task or command.`},{separator:!0},{caption:`About Paint`,mnemonic:`A`,helpText:`Displays program information, version number, and copyright.`,instance:new class{execute(){We(`paint-dialog-about`)}}}]},$i=class{async execute(e){Z(e);let{previewCanvas:t,context:n}=e;if(!t||!n)return;let{canvas:r}=n,i=await We(`paint-dialog-attributes`,{width:r.width.toString(),height:r.height.toString(),unit:`pels`,color:`colors`});if(!i)return;let a=parseInt(i.width,10),o=parseInt(i.height,10);if(!this.isValidValue(a)||!this.isValidValue(o)){await O(`Bitmaps must be greater than one pixel on a side.`,`warning`,`Paint`);return}if(!vi(a,o)){await yi();return}let s=n.getImageData(0,0,r.width,r.height);r.width=t.width=a,r.height=t.height=o,Ri(e,!1),n.putImageData(s,0,0),e.history?.commit()}isValidValue(e){return isFinite(e)&&e>0}},ea=class{execute(e){Z(e);let{canvas:t,context:n,selection:r,history:i}=e;if(n&&t){let e=n.globalCompositeOperation;n.globalCompositeOperation=`difference`,n.fillStyle=`white`,r?n.fillRect(r.x,r.y,r.width,r.height):n.fillRect(0,0,t.width,t.height),n.globalCompositeOperation=e,i?.commit()}}},ta={caption:`Image`,mnemonic:`I`,helpText:``,entries:[{caption:`Flip/Rotate…`,mnemonic:`F`,helpText:`Flips or rotates the picture or a selection.`,instance:new class e{async execute(t){Z(t);let{context:n,canvas:r,previewCanvas:i,history:a}=t,o=await We(`paint-dialog-flip-and-rotate`);o&&r&&n&&i&&a&&e.flipOrRotate(o,r,i,n,a)}static flipOrRotate(t,n,r,i,a){let o=e.cloneCanvas(n);t.action===`flip`?e.flip(t.param,n,i):t.action===`rotate`&&e.rotate(t.param,n,r,i),i.drawImage(o,0,0),i.setTransform(1,0,0,1,0,0),a.commit()}static cloneCanvas(e){let t=document.createElement(`canvas`);return t.width=e.width,t.height=e.height,t.getContext(`2d`)?.drawImage(e,0,0),t}static flip(e,t,n){e===`horizontal`?(n.translate(t.width,0),n.scale(-1,1)):e===`vertical`&&(n.translate(0,t.height),n.scale(1,-1))}static rotate(t,n,r,i){t===90?(e.rotateCanvas(n,r),i.translate(n.width,0),i.rotate(e.getRadianAngle(90))):t===180?(i.translate(n.width,n.height),i.rotate(e.getRadianAngle(180))):t===270&&(e.rotateCanvas(n,r),i.translate(0,n.height),i.rotate(e.getRadianAngle(270)))}static rotateCanvas(e,t){let{height:n,width:r}=e;e.height=t.height=r,e.width=t.width=n}static getRadianAngle(e){return e*Math.PI/180}}},{caption:`Stretch/Skew…`,mnemonic:`S`,shortcut:`Ctrl+W`,helpText:`Stretches or skews the picture or a selection.`},{caption:`Invert Colors`,mnemonic:`I`,shortcut:`Ctrl+I`,helpText:`Inverts the colors of the picture or a selection.`,instance:new ea},{caption:`Attributes…`,mnemonic:`A`,shortcut:`Ctrl+E`,helpText:`Changes the attributes of the picture.`,instance:new $i},{caption:`Clear Image`,mnemonic:`C`,shortcut:`Ctrl+Shft+N`,helpText:`Clears the picture or selection.`,instance:new Ki}]},na=class{async execute({palette:e}){let t=e.length,n=4+t*4,r=24+t*4,i=new ArrayBuffer(r),a=new Uint8Array(i),o=new DataView(i),s=new TextEncoder;a.set(s.encode(`RIFF`)),o.setUint32(4,r-8,!0),a.set(s.encode(`PAL `),8),a.set(s.encode(`data`),12),o.setUint32(16,n,!0),o.setUint16(20,768,!0),o.setUint16(22,t,!0);let c=document.createElement(`canvas`).getContext(`2d`);for(let n=0;n<t;n++){c.fillStyle=e[n],c.fillRect(0,0,1,1);let[t,r,i]=c.getImageData(0,0,1,1).data,a=24+n*4;o.setUint8(a,t),o.setUint8(a+1,r),o.setUint8(a+2,i),o.setUint8(a+3,0)}await Qr(new Blob([i],{type:`application/octet-stream`}),{fileName:`untitled.pal`,extensions:[`.pal`],description:`Palette`})}},ra=class{async execute(e){try{let t=await Xr({extensions:[`.pal`],description:`Palette`});await this.updateContextFromFile(t,e)}catch{}}async updateContextFromFile(e,t){try{let n=await e.arrayBuffer();this.readPalette(n).forEach((e,n)=>t.palette[n]=e),j(t.element)}catch{await O(`${e.name}\nPaint cannot open this file.\nThis file is not in the correct format.`,`warning`,`Paint`)}}readPalette(e){let t=new DataView(e),n=new TextDecoder;if(n.decode(e.slice(0,4))!==`RIFF`)throw Error(`Non-RIFF palettes are not supported.`);if(n.decode(e.slice(8,12))!==`PAL `)throw Error(`Only PAL form types are supported.`);if(n.decode(e.slice(12,16))!==`data`)throw Error(`Expected a data chunk.`);let r=[],i=t.getUint16(22,!0);for(let e=0;e<i;e++){let n=24+e*4,i=t.getUint8(n),a=t.getUint8(n+1),o=t.getUint8(n+2);r.push(`rgb(${i} ${a} ${o})`)}return r.slice(0,26)}},ia=class{isChecked({drawOpaque:e}){return e}execute(e){e.drawOpaque=!e.drawOpaque,j(e.element)}},aa={caption:`Options`,mnemonic:`O`,helpText:``,entries:[{caption:`Edit Colors…`,mnemonic:`E`,helpText:`Creates a new color.`,instance:new class{execute(e){e.element?.dispatchEvent(new CustomEvent(`edit-color`))}}},{caption:`Get Colors…`,mnemonic:`G`,helpText:`Uses a previously saved palette of colors.`,instance:new ra},{caption:`Save Colors…`,mnemonic:`S`,helpText:`Saves the current palette of colors to a file.`,instance:new na},{caption:`Draw Opaque`,mnemonic:`D`,helpText:`Makes the current selection either opaque or transparent.`,instance:new ia}]},oa=class{async execute(e){let t=await We(`paint-dialog-custom-zoom`,{currentMagnifierSize:e.magnifierSize});t?.magnifierSize&&(e.magnifierSize=t.magnifierSize,j(e.element))}},sa=class{execute(e){e.magnifierSize=4,j(e.element)}},ca=class{execute(e){e.magnifierSize=1,j(e.element)}},la=class{isChecked(e){return e.text.showToolbar??!1}canExecute(e){return e.text.active}execute(e){e.text.showToolbar=!e.text.showToolbar,R(e),j(e.element)}},ua=class{async execute({canvas:e}){e&&await e.requestFullscreen()}},da=class{isChecked({view:{statusBar:e}}){return e}execute(e){e.view.statusBar=!e.view.statusBar,j(e.element)}},fa=class{isChecked({view:{toolBox:e}}){return e}execute(e){e.view.toolBox=!e.view.toolBox,j(e.element)}},pa=class{isChecked({view:{colorBox:e}}){return e}execute(e){e.view.colorBox=!e.view.colorBox,j(e.element)}},ma=class{canExecute(e){return e.magnifierSize>=4}isChecked(e){return this.canExecute(e)&&e.showGrid==1}execute(e){e.showGrid=!e.showGrid,j(e.element)}},ha=[Zi,Wi,{caption:`View`,mnemonic:`V`,helpText:``,entries:[{caption:`Tool Box`,shortcut:`Ctrl+T`,mnemonic:`T`,helpText:`Shows or hides the tool box.`,instance:new fa},{caption:`Color Box`,shortcut:`Ctrl+A`,mnemonic:`C`,helpText:`Shows or hides the color box.`,instance:new pa},{caption:`Status Bar`,mnemonic:`S`,helpText:`Shows or hides the status bar.`,instance:new da},{separator:!0},{caption:`Zoom`,mnemonic:`Z`,helpText:``,entries:[{caption:`Normal Size`,mnemonic:`N`,shortcut:`Ctrl+PgUp`,helpText:`Zooms the picture to 100%.`,instance:new ca},{caption:`Large Size`,mnemonic:`L`,shortcut:`Ctrl+PgDn`,helpText:`Zooms the picture to 400%.`,instance:new sa},{caption:`Custom…`,mnemonic:`u`,helpText:`Zooms the picture.`,instance:new oa},{separator:!0},{caption:`Show Grid`,mnemonic:`G`,shortcut:`Ctrl+G`,helpText:`Shows or hides the grid.`,instance:new ma},{caption:`Show Thumbnail`,mnemonic:`h`,helpText:`Shows or hides the thumbnail view of the picture.`}]},{caption:`View Bitmap`,mnemonic:`V`,shortcut:`Ctrl+F`,helpText:`Displays the entire picture.`,instance:new ua},{caption:`Text Toolbar`,mnemonic:`e`,helpText:`Shows or hides the text toolbar.`,instance:new la}]},ta,aa,Qi],ga=`For Help, click Help Topics on the Help Menu.`,_a=class extends C{static get styles(){return o`
      :host {
        --button-face: rgb(192 192 192);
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

      @media print {
        * {
          display: none;
        }

        paint-canvas {
          display: block;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
        }
      }

      div {
        overflow: hidden;
        flex: 1;
        display: flex;
      }

      div > paint-canvas {
        flex: 1;
      }

      div > paint-tool-bar {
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

      paint-ruler {
        z-index: 1;
      }

      paint-tool-box {
        margin-top: -2px;
        flex: 1;
      }
    `}constructor(){super(),this.areaText=``,this.coordinateText=``,this.helpText=ga,this.drawingContext=z,this.previousTitle=``,this.areaText=``,this.coordinateText=``,this.helpText=ga,this.drawingContext=z,this.drawingContext.history=new ki(this.drawingContext),this.addEventListener(`set-help-text`,(e=>{this.helpText=e.detail??ga})),this.addEventListener(`coordinate`,(e=>{this.coordinateText=e.detail?`${e.detail.x},${e.detail.y}`:``})),this.addEventListener(`area`,(e=>{this.areaText=e.detail?`${e.detail.width}x${e.detail.height}`:``})),this.addEventListener(`drawing-context-changed`,(e=>{let t=e.detail;Kr(t),this.drawingContext=t})),this.addEventListener(`invoke-action`,(e=>{e.detail(this.drawingContext)})),this.addEventListener(`canvas-ready`,()=>Oi(this.drawingContext)),this.beforeUnloadListener=this.onBeforeUnload.bind(this),window.addEventListener(`beforeunload`,this.beforeUnloadListener),this.keyDownListener=this.onKeyDown.bind(this),window.addEventListener(`keydown`,this.keyDownListener),ji(this),this.registerHotkeys(ha)}registerHotkeys(e){e.filter(e=>!(`separator`in e&&e.separator)).forEach(e=>{`entries`in e&&Array.isArray(e.entries)&&this.registerHotkeys(e.entries),`shortcut`in e&&typeof e.shortcut==`string`&&X(Ai(e.shortcut),()=>(this.canActionExecute(e,this.drawingContext)&&this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e.instance?.execute.bind(e.instance),bubbles:!0,composed:!0})),!1))})}canActionExecute(e,t){return e.instance?!e.instance.canExecute||e.instance.canExecute(t):!1}render(){return this.dispatchTitleChangeEvent(),y`
      <paint-menu-bar
        .entries="${ha}"
        .drawingContext="${this.drawingContext}"
      ></paint-menu-bar>
      <div>
        ${this.drawingContext.view.toolBox?y` <paint-tool-bar>
              <paint-ruler></paint-ruler>
              <paint-tool-box
                .drawingContext="${this.drawingContext}"
              ></paint-tool-box>
              <paint-ruler></paint-ruler>
            </paint-tool-bar>`:``}
        <paint-canvas .drawingContext="${this.drawingContext}"></paint-canvas>
      </div>
      ${this.drawingContext.view.colorBox?y` <paint-tool-bar class="color-box">
            <paint-color-box .drawingContext="${this.drawingContext}">
            </paint-color-box>
            <paint-ruler></paint-ruler>
          </paint-tool-bar>`:``}
      ${this.drawingContext.view.statusBar?y` <paint-status-bar
            helpText="${this.helpText}"
            coordinateText="${this.coordinateText}"
            areaText="${this.areaText}"
          ></paint-status-bar>`:``}
      ${this.drawingContext.view.textToolbar?y` <paint-dialog-text-toolbar
            .drawingContext="${this.drawingContext}"
          ></paint-dialog-text-toolbar>`:``}
    `}dispatchTitleChangeEvent(){this.previousTitle!==this.drawingContext.document.title&&(this.previousTitle=this.drawingContext.document.title,this.dispatchEvent(new CustomEvent(`titlechange`,{detail:{title:this.drawingContext.document.title},composed:!0,bubbles:!0})))}onBeforeUnload(e){gi(this.drawingContext)&&(e.preventDefault(),e.returnValue=``)}onKeyDown(e){let t=Hr(e);t!==0&&Ur(this.drawingContext,t)&&(e.preventDefault(),j(this))}disconnectedCallback(){super.disconnectedCallback(),this.beforeUnloadListener&&window.removeEventListener(`beforeunload`,this.beforeUnloadListener),this.keyDownListener&&window.removeEventListener(`keydown`,this.keyDownListener)}};D([E()],_a.prototype,`areaText`,void 0),D([E()],_a.prototype,`coordinateText`,void 0),D([E()],_a.prototype,`helpText`,void 0),D([E()],_a.prototype,`drawingContext`,void 0),_a=D([w(`paint-app`)],_a);var va=class extends C{static get styles(){return o`
      :host,
      * {
        box-sizing: border-box;
      }

      :host {
        display: inline-block;

        background-color: var(--button-face);
        color: var(--button-text);

        border: 1px solid var(--button-light);
        border-right-color: var(--button-darker);
        border-bottom-color: var(--button-darker);

        width: 75px;
        height: 23px;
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

      :host(:focus) {
        border-color: var(--button-darker);
        border-right-width: 2px;
        border-bottom-width: 2px;
        outline: none;
      }

      :host(:focus) div.inline-border {
        border-top-color: var(--button-light);
        border-left-color: var(--button-light);

        padding-right: 1px;
        padding-bottom: 1px;
      }

      :host(:focus) div.focus-border {
        border: 1px dotted var(--button-text);
      }

      :host(:active:hover) {
        border-color: var(--button-darker);
        border-right-width: 1px;
        border-bottom-width: 1px;
      }

      :host(:active:hover) div.inline-border {
        border-color: var(--button-dark);

        padding-right: 2px;
        padding-bottom: 2px;
      }

      :host(:active:hover) div.focus-border {
        padding-top: 1px;
        padding-left: 1px;
      }

      path {
        color: currentColor;
      }

      ::slotted(.mnemonic) {
        text-decoration: underline;
      }
    `}constructor(){super(),this.addEventListener(`keydown`,e=>{[`Space`,`Enter`].includes(e.code)&&this.dispatchEvent(new MouseEvent(`click`))})}render(){return y` <div class="inline-border">
      <div class="focus-border">
        <slot></slot>
      </div>
    </div>`}};va=D([w(`paint-button`)],va);var ya={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},ba=e=>(...t)=>({_$litDirective$:e,values:t}),xa=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};function Sa(e,t){for(;e.length>0;)e.removeProperty(e.item(0));for(let[n,r]of Object.entries(t))r!==void 0&&e.setProperty(n,r)}var Q=ba(class extends xa{constructor(e){if(super(e),e.type!==ya.ATTRIBUTE||e.name!==`style`||(e.strings?.length??0)>2)throw Error(`inlineStyle must be the only expression of a style attribute.`)}render(e){return Object.entries(e).filter(([,e])=>e!==void 0).map(([e,t])=>`${e}: ${t};`).join(` `)}update(e,[t]){let n=this.render(t);if(n!==this.previousCssText){this.previousCssText=n;let{style:r}=e.element;Sa(r,t)}return b}}),$=class extends C{constructor(...e){super(...e),this.drawingContext=z,this.inCanvas=!1,this.canvasWidth=screen.width,this.canvasHeight=screen.height,this.pointerDown=!1,this.previewColor=`primary`,this.lastPointerEventTime=0,this.toolSize=``}static get styles(){return o`
      :host {
        height: 100%;

        box-sizing: border-box;
        border: 1px solid var(--button-dark);
        border-bottom-color: var(--button-light);
        border-right-color: var(--button-light);

        overflow: hidden;
      }

      div.frame {
        height: 100%;

        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        border-bottom-color: var(--button-face);
        border-right-color: var(--button-face);

        overflow: hidden;
      }

      div.scroll-container {
        height: 100%;
        overflow: auto;
        touch-action: none;
      }

      div.document {
        vertical-align: top;
        display: inline-grid;
        grid-template-columns: 3px auto 3px;
        grid-template-rows: 3px auto 3px;
      }

      paint-handle {
        place-self: center;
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

      canvas.preview {
        pointer-events: none;
      }

      @media print {
        :host,
        * {
          border: 0 !important;
        }

        canvas.main {
          position: fixed;
          top: 0;
          left: 0;
          width: auto;
          height: auto;
          max-width: 100%;
          max-height: 100%;
        }
      }
    `}willUpdate(){let e=this.drawingContext.tool.instance,t=Wr(this.drawingContext),n=e===this.tool&&t!==this.toolSize;if(this.toolSize=t,n&&this.lastPointerPosition&&this.onPointerMove(this.lastPointerPosition),e===this.tool)return;let r=this.tool?.onFinish?.(this.drawingContext);this.tool=e,r&&this.drawingContext.history?.commit()}render(){let{magnifierSize:e}=this.drawingContext,t=Q({transform:`scale(${e})`}),n=Q({width:`${this.canvasWidth*e}px`,height:`${this.canvasHeight*e}px`,"--grid-size":`${e}px`});return y`
      <div class="frame">
        <div class="scroll-container">
          <div class="document">
            <paint-handle disabled></paint-handle>
            <paint-handle disabled></paint-handle>
            <paint-handle disabled></paint-handle>
            <paint-handle disabled></paint-handle>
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
            ${this.drawingContext.showGrid&&this.drawingContext.magnifierSize>=4?y`<paint-grid style="${n}"></paint-grid>`:``}
            <paint-text-area
              .drawingContext="${this.drawingContext}"
            ></paint-text-area>
            <paint-handle></paint-handle>
            <paint-handle disabled></paint-handle>
            <paint-handle></paint-handle>
            <paint-handle></paint-handle>
          </div>
        </div>
      </div>
    `}firstUpdated(){if(!this.shadowRoot)throw Error(`Shadow root not present.`);let e=this.shadowRoot.querySelector(`canvas.main`),t=this.shadowRoot.querySelector(`canvas.preview`),n=e.getContext(`2d`,{desynchronized:!0}),r=t.getContext(`2d`,{desynchronized:!0});if(!n||!r)throw Error(`Canvas context not present.`);n.imageSmoothingEnabled=!1,this.drawingContext.canvas=e,this.drawingContext.context=n,this.drawingContext.previewCanvas=t,this.drawingContext.previewContext=r,this.drawingContext.element=this,Ri(this.drawingContext),this.drawingContext.document.dirty=!1,j(this),document.addEventListener(`pointermove`,e=>this.throttledPointerMove(e)),document.addEventListener(`pointerup`,e=>this.onPointerUp(e)),this.dispatchEvent(new CustomEvent(`canvas-ready`,{bubbles:!0,composed:!0}))}throttledPointerMove(e){let t=Date.now();t-this.lastPointerEventTime<8||(this.lastPointerEventTime=t,this.onPointerMove(e))}getToolEventArgs(e,t){let n=this.pointerDown?this.previewColor:`primary`,r=n===`primary`?`secondary`:`primary`,i={stroke:{key:n,value:this.drawingContext.colors[n]},fill:{key:r,value:this.drawingContext.colors[r]}};return[e,t,this.drawingContext,i]}onPointerDown(e){if(this.pointerDown=!0,this.lastPointerPosition={clientX:e.clientX,clientY:e.clientY},this.previewColor=e.button===2?`secondary`:`primary`,this.drawingContext.text.active=!1,R(this.drawingContext),j(this),this.tool?.onPointerDown){let{x:t,y:n}=this.getCoordinates(e);this.tool.onPointerDown(...this.getToolEventArgs(t,n),{x:e.clientX,y:e.clientY})}e.preventDefault()}onPointerMove({clientX:e,clientY:t}){this.lastPointerPosition={clientX:e,clientY:t};let{x:n,y:r}=this.getCoordinates({clientX:e,clientY:t});this.inCanvas&&this.dispatchCoordinates(n,r),this.tool?.onPointerHover&&this.tool.onPointerHover(...this.getToolEventArgs(n,r)),this.pointerDown&&this.tool?.onPointerMove&&this.tool.onPointerMove(...this.getToolEventArgs(n,r))}onPointerUp(e){if(!this.pointerDown)return;this.lastPointerPosition={clientX:e.clientX,clientY:e.clientY};let{x:t,y:n}=this.getCoordinates(e),r=this.tool?.onPointerUp?.(...this.getToolEventArgs(t,n));this.dispatchCoordinates(t,n),r!==!1&&this.drawingContext.history?.commit(),this.pointerDown=!1,this.tool?.onPointerHover&&this.tool.onPointerHover(...this.getToolEventArgs(t,n))}dispatchCoordinates(e,t){let{canvas:n}=this.drawingContext,r=this.inCanvas&&n?{x:Math.max(0,Math.min(n.width,e)),y:Math.max(0,Math.min(n.height,t))}:void 0;this.dispatchEvent(new CustomEvent(`coordinate`,{detail:r,bubbles:!0,composed:!0}))}onPointerEnter(){this.inCanvas=!0;let{canvas:e,tool:t}=this.drawingContext;e&&(e.style.cursor=t.cursor??`default`)}onPointerLeave(){this.inCanvas=!1,this.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0}))}getCoordinates({clientX:e,clientY:t}){if(!this.drawingContext.canvas)throw Error(`Canvas not initialized yet.`);let{left:n,top:r}=this.drawingContext.canvas.getBoundingClientRect();return{x:Math.floor((e-n)/this.drawingContext.magnifierSize),y:Math.floor((t-r)/this.drawingContext.magnifierSize)}}};D([T()],$.prototype,`drawingContext`,void 0),D([T({attribute:!1})],$.prototype,`inCanvas`,void 0),D([T({attribute:!1})],$.prototype,`tool`,void 0),D([T({attribute:!1})],$.prototype,`canvasWidth`,void 0),D([T({attribute:!1})],$.prototype,`canvasHeight`,void 0),$=D([w(`paint-canvas`)],$);var Ca=class extends C{constructor(...e){super(...e),this.drawingContext=z}static get styles(){return o`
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
    `}render(){return y`
      <paint-color-switcher
        primaryColor="${this.drawingContext.colors.primary}"
        secondaryColor="${this.drawingContext.colors.secondary}"
        @pointerdown="${e=>this.swapColors(e)}"
      >
      </paint-color-switcher>
      ${this.drawingContext.palette.map((e,t)=>y` <paint-color-picker
            .index="${t}"
            .drawingContext="${this.drawingContext}"
          >
          </paint-color-picker>`)}
    `}swapColors({pointerType:e}){if([`pen`,`touch`].includes(e)){let{primary:e,secondary:t}=this.drawingContext.colors;this.drawingContext.colors.primary=t,this.drawingContext.colors.secondary=e,j(this)}}};D([T()],Ca.prototype,`drawingContext`,void 0),Ca=D([w(`paint-color-box`)],Ca);var wa=class extends C{constructor(...e){super(...e),this.drawingContext=z,this.index=0,this.onEditColor=()=>{let e=this.drawingContext.selectedPaletteIndex;this.index===e&&this.openColorPicker()}}connectedCallback(){super.connectedCallback(),this.addEventListener(`click`,()=>{this.dispatchColorEvent(`primary`)}),this.addEventListener(`contextmenu`,e=>{this.dispatchColorEvent(`secondary`),e.preventDefault()}),this.addEventListener(`dblclick`,()=>{this.openColorPicker()}),this.drawingContext.element?.addEventListener(`edit-color`,this.onEditColor)}disconnectedCallback(){super.disconnectedCallback(),this.drawingContext.element?.removeEventListener(`edit-color`,this.onEditColor)}get color(){return this.drawingContext.palette[this.index]}static get styles(){return o`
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
      }

      input {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        opacity: 0;
        pointer-events: none;
      }
    `}openColorPicker(){try{this.colorInput.showPicker()}catch{this.colorInput.focus(),this.colorInput.click()}}onChange(e){let t=e.target;this.drawingContext.palette[this.index]=t.value,this.drawingContext.colors.primary=t.value,j(this)}dispatchColorEvent(e){this.drawingContext.selectedPaletteIndex=this.index,this.drawingContext.colors[e]=this.color,j(this)}render(){return y`<div
        class="frame"
        style="${Q({"background-color":this.color})}"
      ></div>
      <input type="color" .value="${this.color}" @change="${this.onChange}" />`}};D([T()],wa.prototype,`drawingContext`,void 0),D([T({type:Number})],wa.prototype,`index`,void 0),D([He(`input`)],wa.prototype,`colorInput`,void 0),wa=D([w(`paint-color-picker`)],wa);var Ta=class extends C{constructor(...e){super(...e),this.primaryColor=``,this.secondaryColor=``}static get styles(){return o`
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
      }
    `}render(){return y`
      <div class="frame">
        <div class="color primary">
          <div
            style="${Q({"background-color":this.primaryColor})}"
          ></div>
        </div>
        <div class="color secondary">
          <div
            style="${Q({"background-color":this.secondaryColor})}"
          ></div>
        </div>
      </div>
    `}};D([T()],Ta.prototype,`primaryColor`,void 0),D([T()],Ta.prototype,`secondaryColor`,void 0),Ta=D([w(`paint-color-switcher`)],Ta);var Ea=class extends C{static get styles(){return o`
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
    `}render(){return y``}};Ea=D([w(`paint-grid`)],Ea);var Da=class extends C{static get styles(){return o`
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
    `}render(){return y``}};Da=D([w(`paint-handle`)],Da);var Oa=class extends C{static get styles(){return o`
      :host {
        box-sizing: border-box;
        border: 1px solid var(--button-dark);
        border-bottom-color: var(--button-light);
        border-right-color: var(--button-light);

        display: flex;
        align-items: flex-end;
      }
    `}render(){return y`<slot></slot>`}};Oa=D([w(`paint-inset-container`)],Oa);var ka=class extends C{static get styles(){return o`
      :host {
        position: absolute;
        top: 100%;
        left: 0;
        z-index: var(--z-index-menu);
        display: inline-block;
        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        border-top: 1px solid var(--button-face);
        border-left: 1px solid var(--button-face);
        background-color: var(--button-face);
        color: var(--button-text);
      }

      :host(.submenu) {
        top: -3px;
        left: 100%;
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

      paint-ruler {
        grid-column: 1 / span 4;
        margin: 1px 0;
      }

      .menu-entry {
        display: contents;
      }

      .menu-entry span {
        box-sizing: border-box;
        padding: 2px 0;
        position: relative;
      }

      .menu-entry span .mnemonic {
        text-decoration: underline;
      }

      .menu-entry:not(:hover) paint-menu {
        display: none;
      }

      .menu-entry .selection svg {
        height: 9px;
        width: 9px;
        margin-left: 6px;
      }

      .menu-entry .opener svg {
        height: 7px;
        width: 4px;
        margin-left: 10px;
      }

      .menu-entry span.shortcut {
        padding-left: 9px;
      }

      .menu-entry span {
        fill: var(--button-text);
      }

      .menu-entry:hover span {
        background-color: var(--highlight);
        color: var(--highlight-text);
        fill: var(--highlight-text);
      }

      .menu-entry.disabled:hover span {
        color: var(--highlight-disabled-text);
        fill: var(--highlight-disabled-text);
        text-shadow: none;
      }

      .menu-entry.disabled:hover svg .shadow {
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
    `}constructor(){super(),this.entries=[],this.drawingContext=z,this.addEventListener(`click`,e=>e.stopPropagation())}render(){return y` <div class="frame">
      ${this.entries.map(e=>this.getMenuEntry(e))}
    </div>`}getMenuEntry(e){return`separator`in e?y` <paint-ruler></paint-ruler>`:y`
      <div
        class="menu-entry ${this.isDisabled(e)?`disabled`:``}"
        @click="${()=>this.execute(e)}"
        @pointerenter="${()=>this.setHelpText(e.helpText)}"
        @pointerleave="${()=>this.setHelpText()}"
      >
        <span class="selection">
          ${this.isChecked(e)?y` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9">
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
        <span>${k(e.caption,e.mnemonic)}</span>
        <span class="${e.shortcut?`shortcut`:``}"
          >${e.shortcut}</span
        >
        <span class="opener">
          ${e.entries?y` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 7">
                  <path d="M0,0v7h1V6h1V5h1V4h1V3H3V2H2V1H1V0H0z" />
                </svg>
                <paint-menu
                  class="submenu"
                  .entries="${e.entries}"
                  .drawingContext="${this.drawingContext}"
                ></paint-menu>`:``}
        </span>
      </div>
    `}isChecked(e){return!!(e.instance?.isChecked&&e.instance.isChecked(this.drawingContext))}isDisabled({instance:e,entries:t}){return!(t||e&&(!e.canExecute||e.canExecute(this.drawingContext)))}execute(e){!this.isDisabled(e)&&e.instance?.execute&&(this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e.instance.execute.bind(e.instance),bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`action-executed`,{bubbles:!0,composed:!0})))}setHelpText(e){this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:e,bubbles:!0,composed:!0}))}};D([T()],ka.prototype,`entries`,void 0),D([T()],ka.prototype,`drawingContext`,void 0),ka=D([w(`paint-menu`)],ka);var Aa=class extends C{static get styles(){return o`
      :host {
        background-color: var(--button-face);
        display: flex;
        height: 20px;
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

      li.active {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      li.disabled {
        color: var(--canvas);
        text-shadow: 1px 1px 0 var(--highlight-text);
      }

      li.active.disabled {
        color: var(--canvas);
        text-shadow: none;
      }

      paint-menu {
        display: none;
      }

      li.active paint-menu {
        display: block;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}constructor(){super(),this.entries=[],this.drawingContext=z,this.activeMenu=null,document.addEventListener(`click`,()=>this.activeMenu=null),this.addEventListener(`action-executed`,()=>this.activeMenu=null)}render(){return y`
      <ul @click="${e=>e.stopPropagation()}">
        ${this.entries.map(e=>y`
            <li
              @click="${()=>this.onClick(e)}"
              @pointerenter="${()=>this.onPointerEnter(e)}"
              @pointerleave="${()=>this.onPointerLeave()}"
              class="${this.activeMenu===e?`active`:``}"
            >
              ${k(e.caption,e.mnemonic)}
              <paint-menu
                .entries="${e.entries}"
                .drawingContext="${this.drawingContext}"
              >
              </paint-menu>
            </li>
          `)}
      </ul>
    `}onClick(e){this.activeMenu=this.activeMenu===e?null:e}onPointerEnter(e){this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:e.helpText,bubbles:!0,composed:!0})),this.activeMenu&&=e}onPointerLeave(){this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0}))}};D([T()],Aa.prototype,`entries`,void 0),D([T()],Aa.prototype,`drawingContext`,void 0),D([T({attribute:!1})],Aa.prototype,`activeMenu`,void 0),Aa=D([w(`paint-menu-bar`)],Aa);var ja=class extends C{static get styles(){return o`
      :host {
        display: block;
        border-top: 1px solid var(--button-dark);
        border-bottom: 1px solid var(--button-light);
      }
    `}render(){return y``}};ja=D([w(`paint-ruler`)],ja);var Ma=class extends C{constructor(...e){super(...e),this.helpText=``,this.coordinateText=``,this.areaText=``}static get styles(){return o`
      :host {
        background-color: var(--button-face);
        box-sizing: border-box;
        height: 23px;
        display: flex;
        padding: 2px 0 0 2px;
      }

      paint-inset-container {
        margin-left: 2px;
        flex: 1;
        overflow: hidden;
        white-space: nowrap;
      }

      paint-inset-container.tool {
        max-width: 115px;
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
    `}render(){return y`
      <paint-inset-container>${this.helpText}</paint-inset-container>
      <paint-inset-container class="tool">
        <img
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPCAYAAAA71pVKAAAAOklEQVQokWPAAv5jE8QGmIhVSHXNFIP/SJiBAZX+z4BdnIGUsCEaEGsiVnV0iapB5uchbjN+moHhPwBmmBjumUjVpgAAAABJRU5ErkJggg=="
          alt=""
        />
        ${this.coordinateText}
      </paint-inset-container>
      <paint-inset-container class="tool">
        <img
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPAQMAAAABGAcJAAAABlBMVEUAAAAAAAClZ7nPAAAAAXRSTlMAQObYZgAAAChJREFUCB1jYBJiYOJiYPoHJoUYgODXKhCpxMSgACZXMDAUgdm/VgEAbW0GLYF8fC8AAAAASUVORK5CYII="
          alt=""
        />
        ${this.areaText}
      </paint-inset-container>
    `}};D([T()],Ma.prototype,`helpText`,void 0),D([T()],Ma.prototype,`coordinateText`,void 0),D([T()],Ma.prototype,`areaText`,void 0),Ma=D([w(`paint-status-bar`)],Ma);function Na(e){e.includes(`BlinkMacSystemFont`)&&console.warn(`break-styled-lines: Using BlinkMacSystemFont can cause Chrome to crash in certain environments!`)}function Pa(e){return Array.isArray(e)&&(e.length>0?typeof e[0]==`string`:!0)}function Fa(e){return Array.isArray(e)&&(e.length>0?!Pa(e):!0)}function Ia(e,t,n,r){let{lastLineWidth:i,lines:a}=e.text.split(``).reduce((e,t)=>{let n=e[e.length-1]||``,r=n.slice(-1);return t===` `&&r!==` `||t!==` `&&r===` `?[...e,t]:[...e.slice(0,-1),`${n}${t}`]},[]).reduce((n,i)=>{r.font=e.font;let{width:a}=r.measureText(i),o=n.lastLineWidth+a;if(o<=t){let e=[...n.lines.slice(-1),i].join(``);return{lastLineWidth:o,lines:[...n.lines.slice(0,-1),e]}}if(a>t&&n.lastLineWidth===0)return{lastLineWidth:a,lines:[...n.lines.slice(0,-1),i]};let s=n.lines.slice(-1).join(``),c=[...n.lines.slice(0,-1),s.trimEnd()];return i.trim().length===0?{lastLineWidth:0,lines:[...c,``]}:{lastLineWidth:a,lines:[...c,i]}},{lastLineWidth:n,lines:[]});return{lastLineWidth:i,text:a.join(`
`)}}function La(e,t){let n=`OffscreenCanvas`in window,r=document.createElement(`canvas`),i=n?r.transferControlToOffscreen():r;i.width=t;let a=i.getContext(`2d`);return a?e.reduce((e,n)=>{let{lastLineWidth:r,text:i}=Ia(n,t,e.lastLineWidth,a);return{lastLineWidth:r,lines:[...e.lines,i]}},{lastLineWidth:0,lines:[]}).lines:(console.warn(`No canvas context was found, so the string was left as is!`),e.map(({text:e})=>e))}function Ra(e,t){return Fa(e)?e.map(({text:e,font:n})=>({text:Ba(e),font:n||t})):Pa(e)?e.map(e=>({text:Ba(e),font:t})):[{text:Ba(e),font:t}]}var za=/(\r\n|\n|\r)/gm;function Ba(e){return e.replace(za,` `)}function Va(e,t,n){Na(n);let r=Ra(e,n);return Pa(e)||Fa(e)?La(r,t):La(r,t)[0]}var Ha=Va;function Ua(e){let t=`"`;for(let n of e){let e=n.codePointAt(0)??0;t+=e===0?`�`:e<=31||e===127?`\\${e.toString(16)} `:n===`"`||n===`\\`?`\\${n}`:n}return`${t}"`}var Wa,Ga=Wa=class extends C{constructor(...e){super(...e),this.editingActive=!1,this.drawingContext=z}static get styles(){return o`
      textarea {
        position: absolute;
        box-sizing: border-box;
        border: 1px dashed var(--highlight);
        padding: 0;
        background-color: transparent;
        color: transparent;
        resize: none;
        outline: 0;
        overflow: hidden;
      }

      textarea::selection {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }
    `}firstUpdated(e){if(super.firstUpdated(e),!this.textarea)throw Error(`Textarea not found.`);let t=this.textarea;t.addEventListener(`input`,()=>{requestAnimationFrame(()=>t.scrollTop=0),this.drawPreview()})}render(){let{context:e,previewContext:t,text:n}=this.drawingContext;return this.style.display=n.active?`block`:`none`,this.editingActive&&!n.active&&this.commitTextBox(),this.editingActive=n.active,e&&t&&n.active&&(this.textarea?.focus(),this.textarea?.scroll(0,0),this.drawPreview()),y`<textarea
      style="${Q(this.getTextAreaStyle())}"
    ></textarea>`}getTextAreaStyle(){let{colors:e,text:t}=this.drawingContext,{width:n,height:r,x:i,y:a,font:o,size:s,bold:c,italic:l,underline:u}=t;return{width:`${n}px`,height:`${r}px`,transform:`translate(${i}px, ${a}px)`,"font-family":Ua(o),"font-size":`${s}px`,"font-weight":c?`bold`:`normal`,"font-style":l?`italic`:`normal`,"text-decoration":u?`underline`:`none`,"caret-color":e.primary}}drawPreview(){this.drawingContext.previewContext&&(M(this.drawingContext.previewContext),this.drawTextBox(this.drawingContext.previewContext))}commitTextBox(){this.editingActive&&!this.drawingContext.text.active&&this.textarea&&this.drawingContext.previewContext&&this.drawingContext.context&&(this.editingActive=!1,M(this.drawingContext.previewContext),this.drawTextBox(this.drawingContext.context),this.textarea.value=``)}drawTextBox(e){let{x:t,y:n,width:r,height:i,size:a,font:o,bold:s,italic:c,underline:l}=this.drawingContext.text;this.drawingContext.drawOpaque&&(e.fillStyle=this.drawingContext.colors.secondary,e.fillRect(t??0,n??0,r??0,i??0)),e.fillStyle=this.drawingContext.colors.primary,e.font=`${c?`italic `:``}${s?`bold `:``}${a}px ${Ua(o)}`;let u=(r??0)-2,d=Wa.getLineHeight(e,a);(this.textarea?.value??``).split(`
`).map(t=>Ha(t,u,e.font).split(`
`)).reduce((e,t)=>e.concat(t),[]).forEach((r,o)=>{let s=(t??0)+1,c=(n??0)+a+d*o;if(!(c-(n??0)>=(i??0))&&(e.fillText(r,s,c),l)){let{width:t}=e.measureText(r);e.fillRect(s,c+1,t,1)}})}static getLineHeight(e,t){let n=e.measureText(``);return typeof n.fontBoundingBoxAscent==`number`&&typeof n.fontBoundingBoxDescent==`number`?n.fontBoundingBoxAscent+n.fontBoundingBoxDescent:t*1.2}};D([T()],Ga.prototype,`drawingContext`,void 0),D([He(`textarea`)],Ga.prototype,`textarea`,void 0),Ga=Wa=D([w(`paint-text-area`)],Ga);var Ka=class extends C{static get styles(){return o`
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
    `}constructor(){super(),this.addEventListener(`pointerenter`,()=>this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:this.tool?.helpText??``,bubbles:!0,composed:!0}))),this.addEventListener(`pointerleave`,()=>this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0})))}render(){return y`
      <div class="wrapper">
        <div
          class="tool"
          style="${Q({"background-position":this.tool?.imagePosition})}"
        ></div>
      </div>
    `}};D([T()],Ka.prototype,`tool`,void 0),Ka=D([w(`paint-tool`)],Ka);var qa=class extends C{constructor(...e){super(...e),this.drawingContext=z,this.options=[{size:9,selectionWidth:17,width:11,height:10,path:`M5,1h1v2h2V1h1v4h1V4h1v2H9V5H6v1h1V5h1v1h1v1h2v1h-1v1H9v1H8V8h1V7H7v1H6v1h1v1H6V9H4v1H3V9h1V8H3V7h2V6H4v1H3V5h2V4h1V3H5v1H4v1H3V4h1V3H3V2h1v1h1V1z`},{size:17,selectionWidth:22,width:18,height:16,path:`M8,0h1v1h1V0h3v1h-3v1h1v1h1V2h1v2h1V3h1V1h1v1h-1v2h-1v1h3V3h1v2h-1v2h-1v1h1v1h-3V7h1V6h-1V5h-2v1h1v3h1v7h-4v-2h1v2h1v-1h1v1h1v-3h-1v-1h1v-1h-2V7H9v1h2V7h1v2h-1v1h1v1h-1v1H9v-2H7v1H6v1h1v2h2v1H7v-1H6v-2H5v1H3v1H2v-1h1v-1h1v-1H3v-1h2v1h1v-1H5V9H4V8h1v1h3V8H6V7H3v1H2V7h1V6h3V4H4V3h1V2h1v2h1v3h1V4h1V3h1v2h1V3h-1V2H9V1H8V0z`},{size:25,selectionWidth:24,width:24,height:24,path:`M14,0v1h-1V0v2h1v2h3v1h2V4h3v1h-1V4h-1v1h-1v2h1v1h2V7h1v1h-2v1h1v1h-1V9h-1v1h-1V9h1V8h-2V6h-1v1h-2v2h-2V8h-1v2h2V9h2V7h1v1h1v1h-1v2h7v1h-1v-1h-2v1h1v2h1v1h-1v-2h-1v-1h-1v-1h-1v1h-1v1h-1v1h1v1h2v2h4v1h-2v4h-1v-2h-6v-2h1v1h-1v1h3v-1h1v1h2v1h1v-3h1v-1h-5v-1h1v-1h-3v-3h-1v2h-1v1h1v1h-2v3h1v1h-1v1h1v1h-1v-1h-2v-1h1v1h1v-2h-2v-1H9v1H8v1h1v1h1v1H8v-1H3v-2H2v-4h1v1H2v2h1v2h1v1h2v-2H4v-2h1v-2h1v-1H5v-1h1v1h1v-1h1v-1h3v1h1v1H9v-1H8v1H7v1H6v2H5v1h1v1h2v-1h1v-1H8v-1h1v-1H8v-1h1v1h3v1H9v1h2v1h1v-2h1v-1h-1v-1h1v-2h1v-1h-1v1h-2v-1H9v-1H8v1H5v1H2v1H1v-1h1v-1h1v1h1V9H0V8h1v1h2V5h3V3H4V2h4v1H7v3H4v2h1v2h3V8H7V7H6v1H5V6h2v1h1v1h1v2h1V9h1V7H9V6H7V5h2V4h1V2H9V1h2v3h2V0H14z`}]}static get styles(){return o`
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
    `}render(){let{airbrushSize:e}=this.drawingContext;return y`
      <ul>
        ${this.options.map(({size:t,selectionWidth:n,width:r,height:i,path:a})=>y`
            <li
              class="${e===t?`selected`:``}"
              style="${Q({width:`${n}px`})}"
              @click="${()=>this.setSize(t)}"
            >
              <svg
                style="${Q({width:`${r}px`,height:`${i}px`})}"
              >
                <path d="${a}"></path>
              </svg>
            </li>
          `)}
      </ul>
    `}setSize(e){this.drawingContext.airbrushSize=e,j(this)}};D([T({type:Object})],qa.prototype,`drawingContext`,void 0),qa=D([w(`paint-tool-airbrush`)],qa);var Ja=class extends C{static get styles(){return o`
      :host {
        background-color: var(--button-face);
        padding-right: 1px;
      }
    `}render(){return y`<slot></slot>`}};Ja=D([w(`paint-tool-bar`)],Ja);var Ya=class extends C{constructor(...e){super(...e),this.drawingContext=z}static get styles(){return o`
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
    `}render(){return y`
      ${Jn.map(e=>y` <paint-tool
            .tool=${e}
            title="${e.tooltip}"
            class="${this.drawingContext?.tool===e?`active`:``} ${e.instance?``:`unavailable`}"
            @click="${()=>this.selectTool(e)}"
          ></paint-tool>`)}
      <paint-inset-container>
        ${this.getToolHtml(this.drawingContext.tool)}
      </paint-inset-container>
    `}selectTool(e){this.drawingContext.text.active=!1,R(this.drawingContext),this.isEditingTool(this.drawingContext.tool)&&(this.drawingContext.previousEditingTool=this.drawingContext.tool),this.drawingContext.tool===e&&[In,Ln].includes(e)?this.drawingContext.tool=this.drawingContext.previousEditingTool:this.drawingContext.tool=e,j(this)}isEditingTool(e){return[Bn,zn,Un,Pn,Hn,Rn,Gn,Wn,qn].includes(e)}getToolHtml(e){return In===e?y` <paint-tool-color-preview
        .drawingContext="${this.drawingContext}"
      ></paint-tool-color-preview>`:[Hn,Un].includes(e)?y` <paint-tool-line-width
        .drawingContext="${this.drawingContext}"
      ></paint-tool-line-width>`:[Wn,Kn,Gn,qn].includes(e)?y` <paint-tool-fill-style
        .drawingContext="${this.drawingContext}"
      ></paint-tool-fill-style>`:[Mn,Nn,Vn].includes(e)?y` <paint-tool-draw-opaque
        .drawingContext="${this.drawingContext}"
      ></paint-tool-draw-opaque>`:Pn===e?y` <paint-tool-eraser-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-eraser-size>`:zn===e?y` <paint-tool-brush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-brush>`:Bn===e?y` <paint-tool-airbrush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-airbrush>`:Ln===e?y` <paint-tool-magnifier-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-magnifier-size>`:``}};D([T()],Ya.prototype,`drawingContext`,void 0),D([T({attribute:!1})],Ya.prototype,`tool`,void 0),Ya=D([w(`paint-tool-box`)],Ya);var Xa=class extends C{constructor(...e){super(...e),this.drawingContext=z,this.brushConfigs=[{type:`circle`,sizes:[{value:7,path:`M3,0h3v1h1v1h1v3H7v1H6v1H3V6H2V5H1V2h1V1h1z`},{value:4,path:`M3,2h2v1h1v2H5v1H3V5H2V3h1z`},{value:1,path:`M4,3h1v1h-1z`}]},{type:`square`,sizes:[{value:8,path:`M0,0H8V8H0z`},{value:5,path:`M2,1H7V6H2z`},{value:2,path:`M3,3H5V5H3z`}]},{type:`forward-diagonal`,sizes:[{value:8,path:`M8,0H7v1H6v1H5v1H4v1H3v1H2v1H1v1H0v1h1V7h1V6h1V5h1V4h1V3h1V2h1V1h1V0z`},{value:5,path:`M7,1H6v1H5v1H4v1H3v1H2v1h1V5h1V4h1V3h1V2h1z`},{value:2,path:`M3,5H4V4H5V3H4V4H3z`}]},{type:`backward-diagonal`,sizes:[{value:8,path:`M0,0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H7V7H6V6H5V5H4V4H3V3H2V2H1V1H0V0z`},{value:5,path:`M2,1h1v1h1v1h1v1h1v1h1v1H6V5H5V4H4V3H3V2H2z`},{value:2,path:`M3,3h1v1h1v1H4V4H3z`}]}]}static get styles(){return o`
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
    `}render(){return y`${this.brushConfigs.map(({type:e,sizes:t})=>t.map(({value:t,path:n})=>y`<div
            @click=${()=>this.onSelect(e,t)}
            class="${this.drawingContext.brush.size===t&&this.drawingContext.brush.type===e?`selected`:``}"
          ><svg viewBox="0 0 8 8"><path d="${n}"></svg>
          <div class="selection"></div>
        </div>`))}`}onSelect(e,t){this.drawingContext.brush.type=e,this.drawingContext.brush.size=t,j(this)}};D([T()],Xa.prototype,`drawingContext`,void 0),Xa=D([w(`paint-tool-brush`)],Xa);var Za=class extends C{constructor(...e){super(...e),this.drawingContext=z}static get styles(){return o`
      :host {
        display: block;
      }
    `}render(){this.style.backgroundColor=this.drawingContext?.previewColor??`transparent`}};D([T()],Za.prototype,`drawingContext`,void 0),Za=D([w(`paint-tool-color-preview`)],Za);var Qa=class extends C{constructor(...e){super(...e),this.drawingContext=z}static get styles(){return o`
      ul {
        list-style-type: none;
        margin: 0;
        padding: 1px 0;
      }

      li {
        box-sizing: border-box;
        height: 29px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2px;
        margin-bottom: 3px;
        image-rendering: pixelated;
        background-repeat: no-repeat;
      }

      li.selected {
        background-color: var(--highlight);
      }

      li.opaque {
        background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACMAAAAXAQMAAAC7/GShAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAABlBMVEUAAAAAAAClZ7nPAAAAAXRSTlMAQObYZgAAAGRJREFUCFtjuJ277XYCQwMDA4MCAwQ0W1nOUWBoWaTkocDAoqTEARKx4lBgaFikBCRZgOJAEeudHQoouiDsnscS0xUYhKYsmcLAMAlIKjBMer4EJNKyBiTSAhLpaZmVjqoL7AYAf/8iQr5WGX0AAAAASUVORK5CYII=');
        background-position: 2px 3px;
      }

      li.transparent {
        background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACMAAAAXAQMAAAC7/GShAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAABlBMVEUAAAAAAAClZ7nPAAAAAXRSTlMAQObYZgAAAGlJREFUCFtjuJ277XYCQwMDA4MCAwQ0W1nOUWBoWaTkocDAoqTEARKx4lBgaFikBCRZgOJAEeudHQoouiDsuZN8TiowcEatWsvA0BnVtVaBoXOaz2mgSJjGaqBI0IqVQJEgj5WousBuAABA1CB3t6hRhgAAAABJRU5ErkJggg==');
        background-position: 1px 3px;
      }

      img {
        image-rendering: pixelated;
      }
    `}render(){return y`
      <ul>
        <li
          class="${this.getClasses(!0)}"
          @click="${()=>this.selectValue(!0)}"
        ></li>
        <li
          class="${this.getClasses(!1)}"
          @click="${()=>this.selectValue(!1)}"
        ></li>
      </ul>
    `}getClasses(e){return[...e===this.drawingContext.drawOpaque?[`selected`]:[],...e?[`opaque`]:[`transparent`]].join(` `)}selectValue(e){this.drawingContext.drawOpaque=e,j(this)}};D([T()],Qa.prototype,`drawingContext`,void 0),Qa=D([w(`paint-tool-draw-opaque`)],Qa);var $a=class extends C{constructor(...e){super(...e),this.drawingContext=z,this.eraserSizes=[4,6,8,10]}static get styles(){return o`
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
    `}render(){return y`
      <ul>
        ${this.eraserSizes.map(e=>y`
            <li
              class="${e===this.drawingContext.eraserSize?`selected`:``}"
              @click="${()=>this.selectSize(e)}"
            >
              <div class="selection-wrapper">
                <div
                  class="size"
                  style="${Q(this.getStyle(e))}"
                ></div>
              </div>
            </li>
          `)}
      </ul>
    `}getStyle(e){return{width:`${e}px`,height:`${e}px`}}selectSize(e){this.drawingContext.eraserSize=e,j(this)}};D([T()],$a.prototype,`drawingContext`,void 0),$a=D([w(`paint-tool-eraser-size`)],$a);var eo=class extends C{constructor(...e){super(...e),this.drawingContext=z,this.fillStyles=[{stroke:!0,fill:!1},{stroke:!0,fill:!0},{stroke:!1,fill:!0}]}static get styles(){return o`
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
    `}render(){return y`
      <ul>
        ${this.fillStyles.map(e=>y`
            <li
              class="${this.isSelected(e)?`selected`:``}"
              @click="${()=>this.onSelect(e)}"
            >
              <div class="item ${this.getClasses(e)}"></div>
            </li>
          `)}
      </ul>
    `}isSelected({stroke:e,fill:t}){return e===this.drawingContext.fillStyle.stroke&&t===this.drawingContext.fillStyle.fill}getClasses({stroke:e,fill:t}){return[...e?[`stroke`]:[],...t?[`fill`]:[]].join(` `)}onSelect(e){this.drawingContext.fillStyle=e,j(this)}};D([T()],eo.prototype,`drawingContext`,void 0),eo=D([w(`paint-tool-fill-style`)],eo);var to=class extends C{constructor(...e){super(...e),this.drawingContext=z,this.lineWidths=[1,2,3,4,5]}static get styles(){return o`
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
    `}render(){return y`
      <ul>
        ${this.lineWidths.map(e=>y` <li
              @click="${()=>this.onUpdateWidth(e)}"
              class="${this.drawingContext.lineWidth===e?`selected`:``}"
            >
              <div style="${Q({height:`${e}px`})}"></div>
            </li>`)}
      </ul>
    `}onUpdateWidth(e){this.drawingContext.lineWidth=e,j(this)}};D([T()],to.prototype,`drawingContext`,void 0),to=D([w(`paint-tool-line-width`)],to);var no=class extends C{constructor(...e){super(...e),this.drawingContext=z,this.selectedMagnifierSize=0,this.selections=[{path:`M3,0H4V9H3V2H1V1H3zM7,3V5H8V7H7V9H8V7h2V9h1V7H10V5h1V3H10V5H8V3zM19,5h1V6H19z`,magnifierSize:1},{path:`M0,1H1V0H4V1H5V4H4V5H3V6H2V7H1V8H5V9H0V7H1V6H2V5H3V4H4V1H1V2H0zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zM18,4h2V6H18z`,magnifierSize:2},{path:`M1,0h3v1h1v1H4V1H1v3h3v1h1v3H4v1H1V8h3V5H1v3H0V1h1zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zM16,2h6V8H16z`,magnifierSize:6},{path:`M1,0h3v1h1v3H4v1h1v3H4v1H1V8h3V5H1v3H0V5h1V4h3V1H1v3H0V1h1zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zm9-2h8V9H15z`,magnifierSize:8}]}static get styles(){return o`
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
    `}connectedCallback(){super.connectedCallback(),this.selectedMagnifierSize=this.drawingContext.magnifierSize}render(){return y` <ul>
      ${this.selections.map(e=>y`<li
            @mousedown="${()=>this.onUpdateMagnifierSize(e.magnifierSize)}"
            class="${this.selectedMagnifierSize===e.magnifierSize?`selected`:``}"
          >
            <svg viewBox="0 0 23 9"><path d="${e.path}" /></svg>
          </li>`)}
    </ul>`}onUpdateMagnifierSize(e){this.drawingContext.magnifierSize=e,this.drawingContext.tool=this.drawingContext.previousEditingTool,j(this)}};D([T()],no.prototype,`drawingContext`,void 0),no=D([w(`paint-tool-magnifier-size`)],no),document.querySelector(`paint-app`)?.addEventListener(`titlechange`,e=>document.title=`${e.detail.title} - Paint`),`serviceWorker`in navigator&&window.addEventListener(`load`,()=>navigator.serviceWorker.register(`/sw.js`));