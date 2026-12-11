(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=new WeakMap,i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce(((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1]),e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map((e=>e instanceof CSSStyleSheet?e:e.styleSheet));else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:f,getOwnPropertySymbols:p,getPrototypeOf:ee}=Object,te=globalThis,ne=te.trustedTypes,re=ne?ne.emptyScript:``,ie=te.reactiveElementPolyfillSupport,ae=(e,t)=>e,oe={toAttribute(e,t){switch(t){case Boolean:e=e?re:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},se=(e,t)=>!l(e,t),ce={attribute:!0,type:String,converter:oe,reflect:!1,useDefault:!1,hasChanged:se};Symbol.metadata??=Symbol(`metadata`),te.litPropertyMetadata??=new WeakMap;var le=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ce){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ce}static _$Ei(){if(this.hasOwnProperty(ae(`elementProperties`)))return;let e=ee(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(ae(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ae(`properties`))){let e=this.properties,t=[...f(e),...p(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise((e=>this.enableUpdating=e)),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach((e=>e(this)))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach((e=>e.hostConnected?.()))}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach((e=>e.hostDisconnected?.()))}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?oe:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?oe:e.converter;this._$Em=r,this[r]=i.fromAttribute(t,e.type)??this._$Ej?.get(r)??null,this._$Em=null}}requestUpdate(e,t,n){if(e!==void 0){let r=this.constructor,i=this[e];if(n??=r.getPropertyOptions(e),!((n.hasChanged??se)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach((e=>e.hostUpdate?.())),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach((e=>e.hostUpdated?.())),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach((e=>this._$ET(e,this[e]))),this._$EM()}updated(e){}firstUpdated(e){}};le.elementStyles=[],le.shadowRootOptions={mode:`open`},le[ae(`elementProperties`)]=new Map,le[ae(`finalized`)]=new Map,ie?.({ReactiveElement:le}),(te.reactiveElementVersions??=[]).push(`2.1.0`);var ue=globalThis,de=ue.trustedTypes,fe=de?de.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,pe=`$lit$`,m=`lit$${Math.random().toFixed(9).slice(2)}$`,me=`?`+m,he=`<${me}>`,ge=document,_e=()=>ge.createComment(``),ve=e=>e===null||typeof e!=`object`&&typeof e!=`function`,ye=Array.isArray,be=e=>ye(e)||typeof e?.[Symbol.iterator]==`function`,xe=`[ 	
\f\r]`,Se=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ce=/-->/g,we=/>/g,h=RegExp(`>|${xe}(?:([^\\s"'>=/]+)(${xe}*=${xe}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),Te=/'/g,Ee=/"/g,De=/^(?:script|style|textarea|title)$/i,g=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),_=Symbol.for(`lit-noChange`),v=Symbol.for(`lit-nothing`),Oe=new WeakMap,y=ge.createTreeWalker(ge,129);function ke(e,t){if(!ye(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return fe===void 0?t:fe.createHTML(t)}var Ae=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=Se;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===Se?c[1]===`!--`?o=Ce:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=h):(De.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=h):o=we:o===h?c[0]===`>`?(o=i??Se,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?h:c[3]===`"`?Ee:Te):o===Ee||o===Te?o=h:o===Ce||o===we?o=Se:(o=h,i=void 0);let d=o===h&&e[t+1].startsWith(`/>`)?` `:``;a+=o===Se?n+he:l>=0?(r.push(s),n.slice(0,l)+pe+n.slice(l)+m+d):n+m+(l===-2?t:d)}return[ke(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},je=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=Ae(t,n);if(this.el=e.createElement(l,r),y.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=y.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(pe)){let t=u[o++],n=i.getAttribute(e).split(m),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?Fe:r[1]===`?`?Ie:r[1]===`@`?Le:Pe}),i.removeAttribute(e)}else e.startsWith(m)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(De.test(i.tagName)){let e=i.textContent.split(m),t=e.length-1;if(t>0){i.textContent=de?de.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],_e()),y.nextNode(),c.push({type:2,index:++a});i.append(e[t],_e())}}}else if(i.nodeType===8){if(i.data===me)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(m,e+1))!==-1;)c.push({type:7,index:a}),e+=m.length-1}}a++}}static createElement(e,t){let n=ge.createElement(`template`);return n.innerHTML=e,n}};function b(e,t,n=e,r){if(t===_)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=ve(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=b(e,i._$AS(e,t.values),i,r)),t}var Me=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??ge).importNode(t,!0);y.currentNode=r;let i=y.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new Ne(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new Re(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=y.nextNode(),a++)}return y.currentNode=ge,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},Ne=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=v,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=b(this,e,t),ve(e)?e===v||e==null||e===``?(this._$AH!==v&&this._$AR(),this._$AH=v):e!==this._$AH&&e!==_&&this._(e):e._$litType$===void 0?e.nodeType===void 0?be(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==v&&ve(this._$AH)?this._$AA.nextSibling.data=e:this.T(ge.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=je.createElement(ke(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new Me(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=Oe.get(e.strings);return t===void 0&&Oe.set(e.strings,t=new je(e)),t}k(t){ye(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(_e()),this.O(_e()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e&&e!==this._$AB;){let t=e.nextSibling;e.remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},Pe=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=v,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=v}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=b(this,e,t,0),a=!ve(e)||e!==this._$AH&&e!==_,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=b(this,r[n+o],t,o),s===_&&(s=this._$AH[o]),a||=!ve(s)||s!==this._$AH[o],s===v?e=v:e!==v&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===v?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},Fe=class extends Pe{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===v?void 0:e}},Ie=class extends Pe{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==v)}},Le=class extends Pe{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=b(this,e,t,0)??v)===_)return;let n=this._$AH,r=e===v&&n!==v||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==v&&(n===v||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Re=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){b(this,e)}},ze={M:pe,P:m,A:me,C:1,L:Ae,R:Me,D:be,V:b,I:Ne,H:Pe,N:Ie,U:Le,B:Fe,F:Re};(0,ue.litHtmlPolyfillSupport)?.(je,Ne),(ue.litHtmlVersions??=[]).push(`3.3.0`);var Be=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new Ne(t.insertBefore(_e(),e),e,void 0,n??{})}return i._$AI(e),i},Ve=globalThis,x=class extends le{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Be(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return _}};x._$litElement$=!0,x.finalized=!0,Ve.litElementHydrateSupport?.({LitElement:x}),(0,Ve.litElementPolyfillSupport)?.({LitElement:x}),(Ve.litElementVersions??=[]).push(`4.2.0`);var S=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer((()=>{customElements.define(e,t)}))},He={attribute:!0,type:String,converter:oe,reflect:!1,hasChanged:se},Ue=(e=He,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e)}}throw Error(`Unsupported decorator location: `+r)};function C(e){return(t,n)=>typeof n==`object`?Ue(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}function w(e){return C({...e,state:!0,attribute:!1})}var We=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n);function T(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return We(n,r,{get(){let n=e.call(this);return n===void 0&&(n=a(this),(n!==null||this.hasUpdated)&&t.call(this,n)),n}})}return We(n,r,{get(){return a(this)}})}}var Ge;function Ke(e){return(t,n)=>We(t,n,{get(){return(this.renderRoot??(Ge??=document.createDocumentFragment())).querySelectorAll(e)}})}function E(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var qe=class extends x{static get styles(){return o`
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
    `}async firstUpdated(e){if(super.firstUpdated(e),`storage`in navigator){let{usage:e,quota:t}=await navigator.storage.estimate();this.totalFreeMemory=t,this.freeMemoryPercentage=100-(e??1)/(t??1)*100}}render(){return g`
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
    `}getFreeMemoryInKB(){if(this.totalFreeMemory===void 0)return`???`;let e=Math.round(this.totalFreeMemory/1024);return Intl.NumberFormat(`en-US`).format(e)}getFreeMemoryPercentage(){return this.freeMemoryPercentage===void 0?`???`:Math.round(this.freeMemoryPercentage)}onOK(){this.dispatchEvent(new CustomEvent(`close`))}};E([C({attribute:!1})],qe.prototype,`totalFreeMemory`,void 0),E([C({attribute:!1})],qe.prototype,`freeMemoryPercentage`,void 0),qe=E([S(`paint-dialog-about`)],qe);var Je=0;function Ye(){return Je>0}function Xe(e,t={}){return new Promise(n=>{let r=document.querySelector(`paint-app`)?.shadowRoot,i=document.createElement(e);Je++,Object.entries(t).forEach(([e,t])=>i[e]=t),i.addEventListener(`close`,e=>{Je--,r?.removeChild(i),n(e.detail)}),r?.appendChild(i)})}function D(e,t=null,n=``,r=`ok`){return Xe(`paint-dialog-message-box`,{prompt:e,icon:t,title:n,layout:r})}function O(e,t){let n=t?e.indexOf(t):-1;return g`${e.substring(0,n)}<span class="mnemonic"
      >${t}</span
    >${e.substring(n+1)}`}var Ze=class extends x{constructor(...e){super(...e),this.width=``,this.height=``,this.unit=`pels`,this.color=`colors`,this.units=[{value:`inches`,label:`Inches`,mnemonic:`I`},{value:`cm`,label:`Cm`,mnemonic:`m`},{value:`pels`,label:`Pels`,mnemonic:`P`}],this.colors=[{value:`black-and-white`,label:`Black and white`,mnemonic:`B`},{value:`colors`,label:`Colors`,mnemonic:`l`}]}static get styles(){return o`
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
    `}render(){return g` <paint-window caption="Attributes" help close>
      <div class="container">
        <form>
          <div class="dimensions">
            <span>${O(`Width:`,`W`)}</span>
            <input
              type="text"
              .value="${this.width}"
              @change="${e=>this.width=e.target.value}"
            />
            <span>${O(`Height:`,`H`)}</span>
            <input
              type="text"
              .value="${this.height}"
              @change="${e=>this.height=e.target.value}"
            />
          </div>

          <fieldset>
            <legend>Units</legend>
            ${this.units.map(({value:e,label:t,mnemonic:n})=>g`
                <label
                  ><input
                    type="radio"
                    name="unit"
                    value="${e}"
                    .checked="${this.unit===e}"
                    @change="${()=>this.unit=e}"
                    disabled
                  />
                  ${O(t,n)}</label
                >
              `)}
          </fieldset>

          <fieldset>
            <legend>Colors</legend>
            ${this.colors.map(({value:e,label:t,mnemonic:n})=>g`
                <label
                  ><input
                    type="radio"
                    name="color"
                    value="${e}"
                    .checked="${this.color===e}"
                    @change="${()=>this.color=e}"
                    disabled
                  />
                  ${O(t,n)}</label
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
            >${O(`Default`,`D`)}
          </paint-button>
        </div>
      </div>
    </paint-window>`}async onOk(){let{width:e,height:t,unit:n,color:r}=this;e.length>5||t.length>5?await D(`Please enter no more than 5 characters.`,`warning`,`Paint`):this.dispatchEvent(new CustomEvent(`close`,{detail:{width:e,height:t,unit:n,color:r}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}onDefault(){this.width=screen.width.toString(),this.height=screen.height.toString(),this.unit=`pels`,this.color=`colors`}};E([w()],Ze.prototype,`width`,void 0),E([w()],Ze.prototype,`height`,void 0),E([w()],Ze.prototype,`unit`,void 0),E([w()],Ze.prototype,`color`,void 0),Ze=E([S(`paint-dialog-attributes`)],Ze);var Qe=[1,2,4,6,8],$e=class extends x{constructor(...e){super(...e),this.currentMagnifierSize=1,this.selectedMagnifierSize=1}static get styles(){return o`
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
    `}firstUpdated(e){super.firstUpdated(e),this.selectedMagnifierSize=this.currentMagnifierSize}render(){return g`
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
                ${Qe.map(e=>g`
                    <label>
                      <input
                        type="radio"
                        name="zoom"
                        value="${e}"
                        @change="${()=>this.selectedMagnifierSize=e}"
                        .checked="${this.selectedMagnifierSize===e}"
                      />
                      ${O((e*100).toString(),e.toString())}%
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
    `}onOk(){this.dispatchEvent(new CustomEvent(`close`,{detail:{magnifierSize:this.selectedMagnifierSize}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};E([C({type:Number,attribute:!1})],$e.prototype,`currentMagnifierSize`,void 0),E([w()],$e.prototype,`selectedMagnifierSize`,void 0),$e=E([S(`paint-dialog-custom-zoom`)],$e);var et=class extends x{constructor(...e){super(...e),this.modes=[{value:`flip-horizontal`,text:`Flip horizontal`,mnemonic:`F`},{value:`flip-vertical`,text:`Flip vertical`,mnemonic:`v`},{value:`rotate`,text:`Rotate by angle`,mnemonic:`R`}],this.selectedMode=this.modes[0].value,this.degrees=[{value:90,mnemonic:`9`},{value:180,mnemonic:`1`},{value:270,mnemonic:`2`}],this.selectedDegree=this.degrees[0].value}static get styles(){return o`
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
    `}render(){return g`
      <paint-window caption="Flip and Rotate" help close>
        <div class="content">
          <div>
            <fieldset>
              <legend>Flip and Rotate</legend>
              <div class="options">
                ${this.modes.map(e=>g`
                    <label
                      ><input
                        type="radio"
                        name="mode"
                        value="${e.value}"
                        @change="${()=>this.selectedMode=e.value}"
                        .checked="${e.value===this.selectedMode}"
                      />
                      ${O(e.text,e.mnemonic)}</label
                    >
                  `)}
                ${this.degrees.map(e=>g`
                    <label
                      ><input
                        type="radio"
                        name="degree"
                        value="${e.value}"
                        @change="${()=>this.selectedDegree=e.value}"
                        .checked="${e.value==this.selectedDegree}"
                        ?disabled="${this.selectedMode!==`rotate`}"
                      />
                      ${O(`${e.value}°`,e.mnemonic)}</label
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
    `}getFlipRotateParams(){return this.selectedMode===`rotate`?{action:`rotate`,param:this.selectedDegree}:{action:`flip`,param:this.selectedMode===`flip-horizontal`?`horizontal`:`vertical`}}onOk(){this.dispatchEvent(new CustomEvent(`close`,{detail:this.getFlipRotateParams()}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};E([w()],et.prototype,`selectedMode`,void 0),E([w()],et.prototype,`selectedDegree`,void 0),et=E([S(`paint-dialog-flip-and-rotate`)],et);function tt(e,t,n){let r=e.indexOf(t),i=n>0?-1:e.length;return e[((r<0?i:r)+n+e.length)%e.length]}var nt={group:`stretch`,unit:`%`,smallest:1,largest:500,notANumber:`Please enter an integer.`},rt={group:`skew`,unit:`Degrees`,smallest:0,largest:89,notANumber:`Please enter a positive integer.`},it=[{...rt,name:`skewHorizontal`,horizontal:!0,caption:`Horizontal:`,mnemonic:`o`,choice:`Skew horizontally`,label:`Skew horizontally, in degrees`},{...rt,name:`skewVertical`,horizontal:!1,caption:`Vertical:`,mnemonic:`e`,choice:`Skew vertically`,label:`Skew vertically, in degrees`},{...nt,name:`stretchVertical`,horizontal:!1,caption:`Vertical:`,mnemonic:`V`,choice:`Stretch vertically`,label:`Stretch vertically, in percent`},{...nt,name:`stretchHorizontal`,horizontal:!0,caption:`Horizontal:`,mnemonic:`H`,choice:`Stretch horizontally`,label:`Stretch horizontally, in percent`}];function at(e,t){if(!/^\s*[+-]?\d+\s*$/.test(t))return e.notANumber;let n=Number(t);return n<e.smallest||n>e.largest?`Please enter an integer between ${e.smallest} and ${e.largest}.`:t.trim().startsWith(`-`)?e.notANumber:void 0}function ot({key:e,code:t}){let n=/^[a-z]$/i.test(e);return it.find(({mnemonic:r})=>n?e.toLowerCase()===r.toLowerCase():t===`Key${r.toUpperCase()}`)}var st={x:27,y:78},k=class extends x{constructor(...e){super(...e),this.stretchHorizontal=!0,this.skewHorizontal=!0,this.values={stretchHorizontal:`100`,stretchVertical:`100`,skewHorizontal:`0`,skewVertical:`0`},this.showsMessage=!1,this.keyDownListener=e=>this.onKeyDown(e)}static get styles(){return o`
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

      /* Measured in Windows 95 Paint: the dialog's font is 8 points high. */
      .content {
        position: relative;
        width: 378px;
        height: 245px;
        font-size: 8pt;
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

      label {
        left: 74px;
        width: 69px;
        height: 16px;
        display: flex;
        align-items: center;
        white-space: nowrap;
      }

      label input {
        width: 12px;
        height: 12px;
        margin: 0 5px 0 1px;
      }

      input[type='text'] {
        width: 66px;
        height: 23px;
        padding: 0 3px;
        font: inherit;
        color: black;
        background-color: white;
        border: 1px solid var(--button-dark);
        border-right-color: var(--button-light);
        border-bottom-color: var(--button-light);
        box-shadow:
          inset 1px 1px var(--button-darker),
          inset -1px -1px var(--button-face);
        outline: none;
      }

      input[type='text']:disabled {
        color: var(--button-dark);
        background-color: var(--button-face);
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

      label.stretchHorizontal {
        top: 44px;
      }

      input.stretchVertical {
        top: 81px;
      }

      label.stretchVertical {
        top: 83px;
      }

      input.skewHorizontal {
        top: 156px;
      }

      label.skewHorizontal {
        top: 158px;
      }

      input.skewVertical {
        top: 195px;
      }

      label.skewVertical {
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
    `}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this.keyDownListener,!0)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this.keyDownListener,!0)}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>{this.placeWindow(),this.radios?.[0]?.focus()})}render(){return g`<paint-window caption="Stretch and Skew" help close>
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
    </paint-window>`}renderRow(e,t){let n=it.find(n=>n.group===e&&n.horizontal===t),r=this.isHorizontal(e)===t;return g`
      <label class="${n.name}">
        <input
          type="radio"
          name="${e}"
          aria-label="${n.choice}"
          .checked="${r}"
          @change="${()=>this.choose(e,t)}"
        />${O(n.caption,n.mnemonic)}
      </label>
      <input
        type="text"
        class="${n.name}"
        name="${n.name}"
        aria-label="${n.label}"
        .value="${this.values[n.name]}"
        ?disabled="${!r}"
        @input="${e=>this.setValue(n.name,e.target.value)}"
      />
      <span class="unit ${n.name}">${n.unit}</span>
    `}isHorizontal(e){return e===`stretch`?this.stretchHorizontal:this.skewHorizontal}choose(e,t){e===`stretch`?this.stretchHorizontal=t:this.skewHorizontal=t}setValue(e,t){this.values={...this.values,[e]:t}}placeWindow(){let e=this.getRootNode().querySelector?.(`paint-menu-bar`);if(!this.window||!e)return;let t=this.getBoundingClientRect(),n=e.getBoundingClientRect();this.window.position={x:n.left-t.left+st.x,y:n.bottom-t.top+st.y},this.window.moveWindow()}onKeyDown(e){if(this.showsMessage)return;let t=e.composedPath()[0];e.key===`Escape`?(e.preventDefault(),e.stopPropagation(),this.onCancel()):e.key===`Enter`?t instanceof HTMLElement&&t.tagName===`PAINT-BUTTON`||(e.preventDefault(),this.onOk()):e.key===`Tab`?(e.preventDefault(),this.focusNextStop(e.shiftKey?-1:1)):this.chooseByMnemonic(e,t)}focusNextStop(e){let t=tt([...this.shadowRoot?.querySelectorAll(`input, paint-button`)??[]].filter(e=>!(e instanceof HTMLInputElement)||!e.disabled&&(e.type!==`radio`||e.checked)),this.shadowRoot?.activeElement,e);t?.focus(),t instanceof HTMLInputElement&&t.type===`text`&&t.select()}chooseByMnemonic(e,t){let n=t instanceof HTMLInputElement&&t.type===`text`;if(e.ctrlKey||e.metaKey||n&&!e.altKey)return;let r=ot(e);r&&(e.preventDefault(),this.choose(r.group,r.horizontal),this.updateComplete.then(()=>this.shadowRoot?.querySelectorAll(`input[name="${r.group}"]`)[+!r.horizontal]?.focus()))}async onOk(){if(this.showsMessage)return;for(let e of it){let t=at(e,this.values[e.name]);if(t){this.showsMessage=!0,await D(t,`warning`,`Paint`),this.showsMessage=!1,this.focusField(e.name);return}}let e=e=>Number(this.values[e]);this.dispatchEvent(new CustomEvent(`close`,{detail:{stretchHorizontal:this.stretchHorizontal,percent:e(this.stretchHorizontal?`stretchHorizontal`:`stretchVertical`),skewHorizontal:this.skewHorizontal,degrees:e(this.skewHorizontal?`skewHorizontal`:`skewVertical`)}}))}focusField(e){let t=this.shadowRoot?.querySelector(`input[name="${e}"]`);t&&!t.disabled&&(t.focus(),t.select())}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};E([w()],k.prototype,`stretchHorizontal`,void 0),E([w()],k.prototype,`skewHorizontal`,void 0),E([w()],k.prototype,`values`,void 0),E([T(`paint-window`)],k.prototype,`window`,void 0),E([Ke(`input[type="radio"]`)],k.prototype,`radios`,void 0),k=E([S(`paint-dialog-stretch-skew`)],k);function A(e){return e.element?.drawingContext??e}var ct=2,lt=10,ut=55;function dt(e){let t=Math.max(ct,Math.floor(e/2)),n=[];for(let e=-t;e<=t;e++)for(let r=-t;r<=t;r++)r*r+e*e<=t*t&&n.push({x:r,y:e});return n}var ft=class{onPointerDown(e,t,n,r){n.context&&(n.context.fillStyle=r.stroke.value),this.currentPosition={x:e,y:t},this.spray(n),this.intervalHandle=setInterval(()=>this.spray(n),ut)}spray(e){let{airbrushSize:t,context:n}=A(e);if(this.currentPosition&&n){let{x:e,y:r}=this.currentPosition,i=dt(t);for(let t=0;t<lt;t++){let t=i[Math.floor(Math.random()*i.length)];n.fillRect(e+t.x,r+t.y,1,1)}}}onPointerMove(e,t,n){this.intervalHandle!==void 0&&(this.currentPosition={x:e,y:t},this.spray(n))}onPointerUp(){this.intervalHandle!==void 0&&(clearInterval(this.intervalHandle),this.intervalHandle=this.currentPosition=void 0)}onCancel(){return this.onPointerUp(),!1}};function j(e){e?.dispatchEvent(new CustomEvent(`drawing-context-changed`,{detail:{...e.drawingContext},bubbles:!0,composed:!0}))}var pt=class{onPointerDown(e,t,n){this.onPointerMove(e,t,n)}onPointerMove(e,t,n){n.context&&(n.previewColor=this.pickColor(e,t,n.context),j(n.element))}onPointerUp(e,t,n,r){n.context&&(n.previewColor=null,n.colors[r.stroke.key]=this.pickColor(e,t,n.context),n.previousEditingTool&&(n.tool=n.previousEditingTool),j(n.element))}onCancel(e){return e.previewColor!==null&&(e.previewColor=null,j(e.element)),!1}pickColor(e,t,n){let[r,i,a]=n.getImageData(e,t,1,1).data;return`rgb(${r} ${i} ${a})`}};function M(e){e?.clearRect(0,0,e.canvas.width,e.canvas.height)}function mt(e,t){let n=t.x-e.x,r=t.y-e.y,i=Math.min(Math.abs(n),Math.abs(r)),a=Math.max(Math.abs(n),Math.abs(r));if((i+a)*(i+a)<2*a*a)return Math.abs(n)>Math.abs(r)?{x:t.x,y:e.y}:{x:e.x,y:t.y};let o=Math.floor((i+a)/2);return{x:e.x+Math.sign(n)*o,y:e.y+Math.sign(r)*o}}function ht(e,t){let n=t.x-e.x,r=t.y-e.y,i=Math.min(Math.abs(n),Math.abs(r));return{x:e.x+Math.sign(n)*i,y:e.y+Math.sign(r)*i}}function N(e,t,n,r=!1){n?.dispatchEvent(new CustomEvent(`coordinate`,{detail:{x:e.x,y:e.y},bubbles:!0,composed:!0})),gt(_t(t.x-e.x,r),_t(t.y-e.y,r),n)}function gt(e,t,n){n?.dispatchEvent(new CustomEvent(`area`,{detail:{width:e,height:t},bubbles:!0,composed:!0}))}function P(e){e?.dispatchEvent(new CustomEvent(`area`,{bubbles:!0,composed:!0}))}function _t(e,t){let n=Math.abs(e)+1;return t&&e<0?-n:n}function vt(e,t){let[n,r]=e.y<t.y||e.y===t.y&&e.x<=t.x?[e,t]:[t,e],i=Math.abs(r.x-n.x),a=r.y-n.y,o=Math.sign(r.x-n.x),s=Math.max(i,a),c=[];for(let e=0;e<=s;e++)c.push(i>=a?{x:n.x+o*e,y:n.y+yt(a*e,s)}:{x:n.x+o*yt(i*e,s),y:n.y+e});return c}function yt(e,t){return t===0?0:-Math.floor((t-2*e)/(2*t))}function bt(e,t=`nonzero`){let n=new Map;return e.forEach((t,r)=>{let i=e[(r+1)%e.length],a=Math.sign(i.y-t.y);xt(t,i).forEach((e,r)=>{let o=Math.min(t.y,i.y)+r,s=n.get(o)??[];s.push({x:e,direction:a}),n.set(o,s)})}),[...n].flatMap(([e,n])=>{let r=[...n].sort((e,t)=>e.x-t.x),i=0;return r.flatMap(({x:n,direction:a},o)=>{i+=a;let s=(o+1<r.length?r[o+1].x:n)-n;return(t===`evenodd`?i%2!=0:i!==0)&&s>0?[{x:n,y:e,width:s,height:1}]:[]})})}function xt(e,t){let[n,r]=e.y<t.y?[e,t]:[t,e],i=r.x-n.x,a=r.y-n.y,o=Math.abs(i)<=a;return Array.from({length:a},(e,t)=>{if(o)return n.x+Math.floor((2*t*i+a)/(2*a));if(t===0)return n.x;let r=Math.ceil((2*t+1)*Math.abs(i)/(2*a))-1;return n.x+Math.sign(i)*r})}var St=5,F=16,Ct=[11.25,33.75,56.25,78.75],wt=[7,8],Tt=[11,12];function Et(e,t,n=!1){let r=n?[...e,...e.slice(0,1)]:e,i=r.filter(({x:e,y:t},n)=>n===0||e!==r[n-1].x||t!==r[n-1].y);return i.length===0?[]:bt(Ot(i,Dt(t)))}function Dt(e){if(e<=St){let t=e>>1,n=e-t;return[{x:n,y:n},{x:-t,y:n},{x:-t,y:-t},{x:n,y:-t}].flatMap(e=>Array(F/4).fill(e))}let t=Ct.map(t=>{let n=t*Math.PI/180;return{x:Math.floor(e/2*Math.cos(n)+.5),y:Math.floor(e/2*Math.sin(n)+.5)}}),n=[...t].reverse(),r=e-2*t[0].x;return[...t,...n.map(({x:e,y:t})=>({x:-e,y:t})),...t.map(({x:e,y:t})=>({x:-e,y:-t})),...n.map(({x:e,y:t})=>({x:e,y:-t}))].map(({x:e,y:t},n)=>({x:wt.includes(n)?e-r:e,y:Tt.includes(n)?t-r:t}))}function Ot(e,t){if(e.length===1)return t.map(t=>kt(e[0],t));let n=e.slice(1).map((t,n)=>{let r=e[n],i=t.x-r.x,a=t.y-r.y;return{from:r,to:t,dx:i,dy:a,corner:jt(i,a)}}),r=(e,n,r)=>r.map(r=>kt(e,t[(n+r+F)%F])),i=(e,t)=>n.flatMap(({from:i,to:a,dx:o,dy:s,corner:c},l)=>{let u=[...r(i,c+e,[0]),...r(a,c+e,[0])],d=l+1<n.length?n[l+1]:void 0,f=!d||o*d.dy-s*d.dx>=0;if(!d||f!==t)return u;let p=(d.corner-c+F)%F,ee=f?At(p-1):At(p&&F-p-1).map(e=>-e);return[...u,...r(a,c+e,ee)]}),a=n[0],o=n[n.length-1],s=F/2,c=At(7);return[...i(0,!0),...r(o.to,o.corner,c),...i(s,!1).reverse(),...r(a.from,a.corner+s,c)]}function kt(e,t){return{x:e.x+t.x,y:e.y+t.y}}function At(e){return Array.from({length:Math.max(e,0)},(e,t)=>t+1)}function jt(e,t){if(t<0||t===0&&e<0)return(jt(-e,-t)+F/2)%F;let n=Math.abs(e),r=[2*t>n,t>=n,t>=2*n].filter(Boolean).length;return e>=0?12+r:3-r}var Mt=2;function Nt(e,t){return Ft(e,t,!0)}function Pt(e,t){return Ft(e,t,!1)}function Ft(e,t,n){if(t>1)return Et(e,t,n);let r=n?[...e,...e.slice(0,1)]:e;return r.slice(1).flatMap((e,t)=>vt(r[t],e).map(e=>({...e,width:1,height:1})))}function It(e){let t=e.map(({y:e})=>e),n=[];for(let r=Math.min(...t);r<=Math.max(...t);r++){let t=Rt(e,r);for(let e=0;e+1<t.length;e+=2){let i=Math.floor(t[e])+1,a=Math.ceil(t[e+1])-1;i<=a&&n.push({x:i,y:r,width:a-i+1,height:1})}}return n}function Lt(e){return[...It(e),...Nt(e,Mt)]}function Rt(e,t){let n=[];return e.forEach((r,i)=>{let a=e[(i+1)%e.length];r.y<=t!=a.y<=t&&n.push(r.x+(a.x-r.x)*(t-r.y)/(a.y-r.y))}),n.sort((e,t)=>e-t)}var zt=500,Bt=2,Vt=2,Ht=class{constructor(e=()=>Date.now()){this.now=e,this.corners=[],this.isSettingCorner=!1,this.hasDrawnOnPress=!1}onPointerDown(e,t,n,r,i={x:e*n.magnifierSize,y:t*n.magnifierSize}){let a={screenPosition:i,time:this.now(),button:r.stroke.key},o=this.lastPress?.button===a.button&&a.time-this.lastPress.time<=zt&&Ut(a.screenPosition,this.lastPress.screenPosition,Bt);this.lastPress=a,this.hasDrawnOnPress=!1,this.corners.length>0&&o?this.hasDrawnOnPress=this.close(n):(this.corners.length===0&&(this.corners=[{x:e,y:t}],this.color=r,j(n.element)),this.isSettingCorner=!0,this.drawPreview(n,this.getCorner(e,t,n)))}onPointerMove(e,t,n){this.isSettingCorner&&this.drawPreview(n,this.getCorner(e,t,n))}onPointerUp(e,t,n){if(!this.isSettingCorner)return this.hasDrawnOnPress;this.isSettingCorner=!1;let r=this.getCorner(e,t,n);this.corners.push(r);let i=Vt*n.lineWidth;return Ut(r,this.corners[0],i)?this.corners.length>2?this.close(n):(this.end(n),!1):(this.drawPreview(n),!1)}isDrawing(){return this.corners.length>0}onFinish(e){return this.close(e)}onCancel(e){return this.end(e).length>0}getCorner(e,t,{shiftKey:n}){let r={x:e,y:t},i=this.corners[this.corners.length-1];return n&&i?mt(i,r):r}drawPreview({previewContext:e,canvas:t,element:n,lineWidth:r},i){if(!e||!t||!this.color)return;let a=i?[...this.corners,i]:this.corners,o=a.map(({x:e})=>e),s=a.map(({y:e})=>e);gt(Math.max(...o)-Math.min(...o)+2*r,Math.max(...s)-Math.min(...s)+2*r,n),M(e),e.fillStyle=this.color.stroke.value,Wt(e,Pt(a,r))}end({previewContext:e,element:t}){let{corners:n}=this;return this.corners=[],this.color=void 0,this.lastPress=void 0,this.isSettingCorner=!1,M(e),n.length>0&&(P(t),j(t)),n}close(e){let{color:t}=this,n=this.end(e),{context:r,canvas:i,fillStyle:a,lineWidth:o}=e;return!r||!i||!t||n.length<2?!1:a.stroke?(a.fill&&(r.fillStyle=t.fill.value,Wt(r,It(n))),r.fillStyle=t.stroke.value,Wt(r,Nt(n,o)),!0):(r.fillStyle=t.fill.value,Wt(r,Lt(n)),!0)}};function Ut(e,t,n){return Math.abs(e.x-t.x)<=n&&Math.abs(e.y-t.y)<=n}function Wt(e,t){for(let{x:n,y:r,width:i,height:a}of t)e.fillRect(n,r,i,a)}var Gt=2;function Kt(e,t,n,r=1/0){if(n>1)return Yt(e,t,n,r).map(({outline:e})=>e);let i=nn(e,t,r);return i.map((e,t)=>{let n=rn(i,t);return n?[{left:e.left,right:n.left-1},{left:n.right+1,right:e.right}]:[e]})}function qt(e,t,n,r=1/0){if(n>1)return Yt(e,t,n,r).map(({interior:e})=>e);let i=nn(e,t,r);return i.map((e,t)=>{let n=rn(i,t);return n?[n]:[]})}function Jt(e,t,n=1/0){return Yt(e,t,Gt,n).map(({outline:e,interior:t})=>{let n=[...e,...t];return n.length?[{left:Math.min(...n.map(({left:e})=>e)),right:Math.max(...n.map(({right:e})=>e))}]:[]})}function Yt(e,t,n,r){let i=Zt(e-2*n,t-2*n,r-2*n);return Qt(e,t,r).map((e,t)=>{let r=i[t-n];if(!e)return{outline:[],interior:[]};if(!r)return{outline:[e],interior:[]};let a=r.left+n,o=r.right+n;return{outline:[{left:e.left,right:a-1},{left:Math.min(e.right,o)+1,right:Math.max(e.right,o)}].filter(Xt),interior:[{left:a,right:Math.min(e.right,o)}].filter(Xt)}})}function Xt({left:e,right:t}){return e<=t}function Zt(e,t,n){return n>0?Qt(e,t,n):e>0&&t>0?Array(t).fill({left:0,right:e-1}):[]}function Qt(e,t,n){if(e<2||t<2)return[];let r=Math.min(e,n),i=Math.min(t,n),a=Math.floor((r-1)/2),o=Math.floor((i-1)/2),s=an(a,o),c=i%2==1,l=a>0&&s[o]===0,u=l&&r%2==1,d=s;u?d=en(s,c):c&&(d=tn(s));let f=$t(e,t,s,d);return u?f[0]=void 0:l&&c&&(f[t-1]=void 0),f}function $t(e,t,n,r){let i=n[0],a=n.length-1,o=[];for(let s=0;s<t;s++){let c=s>a,l=Math.max(c?s-(t-1-a):a-s,0),u=c?r:n,d=i-n[l],f=e-1-i+u[l];o.push(d<=f?{left:d,right:f}:void 0)}return o}function en(e,t){let n=e.filter(t=>t===e[0]).length,r=t?n:Math.ceil(n/2);return e.map((e,t)=>t<r?e:e-1)}function tn(e){let t=[...e];for(let n=1;n<e.length;n++){let r=(e[n+1]??-1)+1;if(e[n]>r){t[n]=r;break}}return t}function nn(e,t,n){if(e<2||t<2)return[];let r=Math.floor((Math.min(e,n)-1)/2),i=Math.floor((Math.min(t,n)-1)/2),a=an(r,i),o=[];for(let n=0;n<t;n++){let s=r-a[Math.max(n<=i?i-n:n-(t-1-i),0)];o.push({left:s,right:e-1-s})}return o}function rn(e,t){let n=e[t-1],r=e[t+1];if(!n||!r)return;let i=Math.max(e[t].left+1,n.left,r.left),a=Math.min(e[t].right-1,n.right,r.right);return i<=a?{left:i,right:a}:void 0}function an(e,t){let n=e>t,r=on(Math.min(e,t),Math.max(e,t)),i=Array(t+1).fill(0);for(let e of r){let[t,r]=n?[e[1],e[0]]:e;i[r]=Math.max(i[r],t)}for(let e=t-1;e>=0;e--)i[e]=Math.max(i[e],i[e+1]);return i}function on(e,t){let n=e*e,r=t*t,i=0,a=t,o=[[i,a]],s=4*r-4*n*t+n;for(;a>0&&i<e&&r*i<n*a;){if(s<0){if(r*(i+1)>=n*a&&sn(n,r,i+1,a)>=0)break;s+=4*r*(2*i+3)}else s+=4*(r*(2*i+3)+n*(2-2*a)),a--;i++,o.push([i,a])}for(s=sn(n,r,i,a);a>0;)s<0?(s+=4*(r*(2*i+2)+n*(3-2*a)),i++):s+=4*n*(3-2*a),a--,o.push([i,a]);return o.push([e,0]),o}function sn(e,t,n,r){return 4*t*(n*n+n)+t+4*e*(r-1)*(r-1)-4*e*t}var cn=10;function ln(e,t,n){let[r,i]=e.y<t.y||e.y===t.y&&e.x<=t.x?[e,t]:[t,e],a=dn(n);return[...un(a,r),...un(mn(i.x-r.x,i.y-r.y,n),r),...un(a,i)]}function un(e,{x:t,y:n}){return e.map(e=>({...e,x:e.x+t,y:e.y+n}))}function dn(e){let t=e>>1;return fn(e).map(({left:e,right:n},r)=>({x:e-t,y:r-t,width:n-e+1,height:1}))}function fn(e){return e===1?[{left:0,right:0}]:e===6?[2,1,0,0,1,2].map(e=>({left:e,right:5-e})):Kt(e,e,1).map(e=>({left:e[0].left,right:e[e.length-1].right}))}function pn(e){return fn(e+1)}function mn(e,t,n){if(e===0&&t===0)return[];let r=hn(e,t,n),i=n>>1;return un(Math.abs(e)>t?yn(e,t,n,r):_n(e,t,r),{x:-i,y:-i})}function hn(e,t,n){let r=pn(n);if(t===0)return{left:{x:r[n].left,y:n},right:{x:r[0].right,y:0}};let i=(n,i)=>{let a=r.map((r,a)=>i*gn({x:r[n],y:a},e,t)),o=a.findIndex((e,t)=>t+1<a.length&&a[t+1]<e),s=o<0?a:a.slice(0,o+1),c=s.indexOf(Math.max(...s));return{x:r[c][n],y:c}};return{left:i(`left`,-1),right:i(`right`,1)}}function gn(e,t,n){let r=Math.floor(cn*e.y*Math.abs(t)/n);return cn*e.x-Math.sign(t)*r}function _n(e,t,{left:n,right:r}){let i=[r,{x:r.x+e,y:r.y+t},{x:n.x+e,y:n.y+t},n],a=Math.min(n.y,r.y),o=Math.max(n.y,r.y)+t,s=[];for(let e=a;e<o;e++){let t=i.flatMap((t,n)=>vn(t,i[(n+1)%i.length],e)),n=Math.min(...t)+1,r=Math.max(...t);n<=r&&s.push({x:n,y:e,width:r-n+1,height:1})}return s}function vn(e,t,n){if(n<Math.min(e.y,t.y)||n>Math.max(e.y,t.y))return[];if(e.y===t.y)return[e.x-1,t.x-1];let r=Math.sign(t.y-e.y),i=r*(t.x-e.x)*(n-e.y),a=r*(t.y-e.y);return[e.x+Math.floor((2*i-a)/(2*a))]}function yn(e,t,n,r){let i=Math.abs(e),a=e<0,o=({x:e,y:t})=>a?{x:n-e,y:t}:{x:e,y:t},[s,c]=a?[o(r.left),o(r.right)]:[r.right,r.left],l=e=>{let n=Math.max(0,Math.min(i,e)),r=Math.floor((2*t*n+i)/(2*i));return t>0&&n>0?Math.max(r,1):r},u=[];for(let e=c.x+1;e<=i+s.x;e++){let t=e>s.x?s.y+l(e-s.x):bn(s,c,e),r=c.y-1+l(e-c.x);u.push({x:a?n-e:e-1,y:t,width:1,height:r-t+1})}return u}function bn(e,t,n){let r=Math.sign(t.x-e.x),i=r*(n-e.x)*(t.y-e.y),a=r*(t.x-e.x);return e.y+Math.floor((2*i-a)/(2*a))+1}function xn(e,t,n){return n>1?ln(e,t,n):vt(e,t).map(e=>({...e,width:1,height:1}))}function Sn(e,t){for(let n of e)t.fillRect(n.x,n.y,n.width,n.height)}function Cn(e,t,n,r){Sn(xn(e,t,n),r)}function wn(e,t){let n=t.x-e.x,r=t.y-e.y;return r===0?`horizontal`:n===0?`vertical`:n>0==r>0?`falling`:`rising`}function Tn(e,t,n){let r=n.x-t.x,i=n.y-t.y,a=Math.min(Math.abs(r),Math.abs(i));switch(e){case`horizontal`:return{x:n.x,y:t.y};case`vertical`:return{x:t.x,y:n.y};case`falling`:return r<0&&i<0?{x:t.x-a,y:t.y-a}:{x:t.x+a,y:t.y+a};case`rising`:return r<0&&i>0?{x:t.x-a,y:t.y+a}:{x:t.x+a,y:t.y-a}}}var En=class{constructor(){this.isLockedByShift=!1,this.from={x:0,y:0},this.to={x:0,y:0},this.pointer={x:0,y:0}}onPointerDown(e,t,n,r){this.color=r,this.from=this.to=this.pointer={x:e,y:t},this.lock=void 0,this.draw(n)}onPointerMove(e,t,n){e!==this.pointer.x||t!==this.pointer.y?(this.pointer={x:e,y:t},this.from=this.to,this.to=this.getTarget(this.pointer,n)):n.shiftKey||(this.lock=void 0),this.draw(n)}paint(e,t,n){t.fillStyle=n.stroke.value,Sn(e,t)}getTarget(e,{shiftKey:t}){return!this.isLockedByShift||!t?(this.lock=void 0,e):(this.lock??=wn(this.to,e),Tn(this.lock,this.to,e))}draw(e){let{context:t}=e;t&&this.color&&this.paint(this.getStroke(this.from,this.to,e),t,this.color)}},Dn=class extends En{constructor(...e){super(...e),this.isLockedByShift=!0}getStroke(e,t,{pencilSize:n}){return xn(e,t,n)}};function On(e){return{r:parseInt(e.slice(1,3),16),g:parseInt(e.slice(3,5),16),b:parseInt(e.slice(5,7),16)}}var kn=/^rgb\((\d+)[ ,]+(\d+)[ ,]+(\d+)\)$/;function I(e){if(e.startsWith(`#`))return On(e);let t=kn.exec(e);if(!t)throw Error(`Unknown color format.`);return{r:Number(t[1]),g:Number(t[2]),b:Number(t[3])}}function An({data:e,width:t,height:n},r,i,{r:a,g:o,b:s}){if(r<0||i<0||r>=t||i>=n)return;let c=new Uint32Array(e.buffer,e.byteOffset,t*n),[l]=new Uint32Array(new Uint8Array([a,o,s,255]).buffer),u=i*t+r,d=c[u];if(d===l)return;let f=[u];for(let e=f.pop();e!==void 0;e=f.pop()){if(c[e]!==d)continue;let n=e-e%t,r=n+t-1,i=e;for(;i>n&&c[i-1]===d;)i--;let a=e;for(;a<r&&c[a+1]===d;)a++;c.fill(l,i,a+1),n>0&&f.push(...jn(c,d,i-t,a-t)),r+1<c.length&&f.push(...jn(c,d,i+t,a+t))}}function jn(e,t,n,r){let i=[];for(let a=n;a<=r;a++)e[a]===t&&(a===n||e[a-1]!==t)&&i.push(a);return i}var Mn=class{onPointerDown(e,t,{canvas:n,context:r},i){if(n&&r){let a=r.getImageData(0,0,n.width,n.height);An(a,e,t,I(i.stroke.value)),r.putImageData(a,0,0)}}};function Nn(e,t,{type:n,size:r}){if(n===`circle`||r===1)return xn(e,t,r);let i=Pn(n,r);return bt(Fn([e,t].flatMap(({x:e,y:t})=>i.map(n=>({x:e+n.x,y:t+n.y})))))}function Pn(e,t){let n=-(t>>1),r=n+t;switch(e){case`square`:return[{x:n,y:n},{x:r,y:n},{x:r,y:r},{x:n,y:r}];case`forward-diagonal`:return[{x:r-1,y:n},{x:r,y:n},{x:n,y:r},{x:n-1,y:r}];case`backward-diagonal`:return[{x:n,y:n},{x:n+1,y:n},{x:r+1,y:r},{x:r,y:r}];default:throw Error(`Unknown brush type.`)}}function Fn(e){let t=[...e].sort((e,t)=>e.x-t.x||e.y-t.y);return[...In(t),...In([...t].reverse())]}function In(e){let t=[];for(let n of e){for(;t.length>=2&&!Ln(t[t.length-2],t[t.length-1],n);)t.pop();t.push(n)}return t.slice(0,-1)}function Ln(e,t,n){return(t.x-e.x)*(n.y-e.y)-(t.y-e.y)*(n.x-e.x)>0}var Rn=class extends En{onPointerHover(e,t,n,r){let{canvas:i,previewContext:a}=n;if(i&&a){M(a),a.fillStyle=r.stroke.value;let i={x:e,y:t};Sn(this.getStroke(i,i,n),a)}}getStroke(e,t,{brush:n}){return Nn(e,t,n)}},zn=1/3;function Bn(e,t,n,r){let[i=e,a=i]=n,o=n.length>0?Vn([e,i,a,t]):[e,t];return r>1?Et(o,r):o.slice(1).flatMap((e,t)=>vt(o[t],e).filter(({x:t,y:n})=>t!==e.x||n!==e.y).map(e=>({...e,width:1,height:1})))}function Vn(e){if(Hn(e))return[Gn(e[0]),Gn(e[3])];let[t,n]=Un(e);return[...Vn(t).slice(0,-1),...Vn(n)]}function Hn([e,t,n,r]){return Math.max(Math.abs(e.x-2*t.x+n.x),Math.abs(e.y-2*t.y+n.y),Math.abs(t.x-2*n.x+r.x),Math.abs(t.y-2*n.y+r.y))<=2*zn}function Un([e,t,n,r]){let i=Wn(e,t),a=Wn(t,n),o=Wn(n,r),s=Wn(i,a),c=Wn(a,o),l=Wn(s,c);return[[e,i,s,l],[l,c,o,r]]}function Wn(e,t){return{x:(e.x+t.x)/2,y:(e.y+t.y)/2}}function Gn({x:e,y:t}){return{x:Math.floor(e+.5),y:Math.floor(t+.5)}}var Kn=3,qn=class{constructor(){this.points=[],this.isSettingPoint=!1}onPointerDown(e,t,n,r){this.color=r,this.isSettingPoint=!0,this.start??={x:e,y:t},this.drawPreview(n,this.getPoint(e,t,n))}onPointerMove(e,t,n){this.isSettingPoint&&this.drawPreview(n,this.getPoint(e,t,n))}onPointerUp(e,t,n){if(!this.isSettingPoint)return!1;this.isSettingPoint=!1;let r=this.getPoint(e,t,n);if(this.points.push(r),this.points.length<Kn)return this.drawPreview(n,r),!1;let{start:i,points:a,color:o}=this;this.end(n);let{context:s,lineWidth:c}=n;return!s||!i||!o?!1:(s.fillStyle=o.stroke.value,Jn(s,i,a,c),!0)}onFinish(e){return this.end(e),!1}onCancel(e){return this.end(e),!1}getPoint(e,t,{shiftKey:n}){let r={x:e,y:t};return n&&this.start&&this.points.length===0?mt(this.start,r):r}drawPreview({previewContext:e,element:t,lineWidth:n},r){let{start:i,color:a}=this;e&&i&&a&&(N(i,r,t,!0),M(e),e.fillStyle=a.stroke.value,Jn(e,i,this.isSettingPoint?[...this.points,r]:this.points,n))}end({previewContext:e,element:t}){let n=this.start!==void 0;this.start=void 0,this.points=[],this.color=void 0,this.isSettingPoint=!1,M(e),n&&P(t)}};function Jn(e,t,[n,...r],i){for(let a of Bn(t,n,r,i))e.fillRect(a.x,a.y,a.width,a.height)}var Yn=class{constructor(){this.startPosition={x:0,y:0}}onPointerDown(e,t,{element:n}){this.startPosition={x:e,y:t},N(this.startPosition,{x:e,y:t},n,!0)}onPointerMove(e,t,n,r){let{canvas:i,element:a,previewContext:o}=n,s=this.getEnd(e,t,n);i&&o&&this.draw(s,n,r,o),N(this.startPosition,s,a,!0)}onPointerUp(e,t,n,r){let{canvas:i,context:a,element:o}=n;if(i&&a){let i=this.getEnd(e,t,n);this.draw(i,n,r,a)}P(o)}getEnd(e,t,{shiftKey:n}){let r={x:e,y:t};return n?ht(this.startPosition,r):r}draw({x:e,y:t},n,r,i){M(n.previewContext);let a={left:Math.min(this.startPosition.x,e),top:Math.min(this.startPosition.y,t),width:Math.abs(e-this.startPosition.x),height:Math.abs(t-this.startPosition.y)};this.drawShape(a,n,r,i)}},Xn=class extends Yn{drawShape({left:e,top:t,width:n,height:r},{fillStyle:i,lineWidth:a},o,s){if(!i.stroke){s.fillStyle=o.fill.value,s.fillRect(e,t,n,r);return}if(a===1&&n===1&&r===1)return;let c=n-2*a,l=r-2*a;if(s.fillStyle=o.stroke.value,c<=0||l<=0){s.fillRect(e,t,n,r);return}let u=e+a,d=t+a;s.fillRect(e,t,n,a),s.fillRect(e,d+l,n,a),s.fillRect(e,d,a,l),s.fillRect(u+c,d,a,l),i.fill&&(s.fillStyle=o.fill.value,s.fillRect(u,d,c,l))}},Zn=class extends Yn{constructor(...e){super(...e),this.cornerSize=1/0}drawShape(e,{fillStyle:t,lineWidth:n},r,i){let{width:a,height:o}=e;if(!t.stroke){let t=Jt(a,o,this.cornerSize);this.drawRows(i,e,t,r.fill.value);return}if(t.fill){let t=qt(a,o,n,this.cornerSize);this.drawRows(i,e,t,r.fill.value)}let s=Kt(a,o,n,this.cornerSize);this.drawRows(i,e,s,r.stroke.value)}drawRows(e,t,n,r){e.fillStyle=r,n.forEach((n,r)=>{for(let{left:i,right:a}of n)e.fillRect(t.left+i,t.top+r,a-i+1,1)})}},Qn=class extends Zn{constructor(...e){super(...e),this.cornerSize=18}},$n=class{constructor(){this.startPosition={x:0,y:0}}onPointerDown(e,t,{previewContext:n,context:r,element:i},a){n&&r&&(this.startPosition={x:e,y:t},n.fillStyle=r.fillStyle=a.stroke.value,N(this.startPosition,{x:e,y:t},i,!0))}onPointerMove(e,t,n){let{previewContext:r,canvas:i,element:a,lineWidth:o}=n;if(i&&r){let i=this.getEnd(e,t,n);this.drawLine(i.x,i.y,r,r,o),N(this.startPosition,i,a,!0)}}onPointerUp(e,t,n){let{previewContext:r,context:i,canvas:a,element:o,lineWidth:s}=n;if(r&&i&&a){let a=this.getEnd(e,t,n);this.drawLine(a.x,a.y,i,r,s)}P(o)}getEnd(e,t,{shiftKey:n}){let r={x:e,y:t};return n?mt(this.startPosition,r):r}drawLine(e,t,n,r,i){M(r),Cn(this.startPosition,{x:e,y:t},i,n)}};function er(e,t,n){M(n),n?.setLineDash([4]),n?.strokeRect(e.x+.5,e.y+.5,t.x-e.x,t.y-e.y),n?.setLineDash([])}var tr=2,nr={"000000":`ffffff`,ffffff:`808080`,8e5:`00ffff`,"008000":`ff00ff`,"000080":`0000ff`,808040:`ffff00`,"0080ff":`00ff00`,"4000ff":`ff0000`,ff0000:`c0c0c0`,"00ff00":`008080`,"0000ff":`800080`,ffff80:`000080`,"80ffff":`808000`,ff0080:`008000`,...Object.fromEntries([`808080`,`808000`,`008080`,`800080`,`004040`,`004080`,`804000`,`c0c0c0`,`ffff00`,`00ffff`,`ff00ff`,`00ff80`,`8080ff`,`ff8040`].map(e=>[e,`c0c0c0`]))};function rr(e){let t=e.map(({x:e})=>e),n=e.map(({y:e})=>e),r=Math.min(...t)-1,i=Math.min(...n)-1,a=Math.max(...t)+2-r,o=Math.max(...n)+2-i;return{x:r,y:i,width:a,height:o,mask:ir(e,a,o),path:e}}function ir(e,t,n){let r=Math.min(...e.map(({x:e})=>e))-1,i=Math.min(...e.map(({y:e})=>e))-1,a=new Uint8Array(t*n);return bt(e,`evenodd`).forEach(e=>{let o=e.y-i,s=Math.max(e.x-r,0),c=Math.min(e.x-r+e.width,t);o>=0&&o<n&&c>s&&a.fill(1,o*t+s,o*t+c)}),a}function ar(e,t){return Pt([e,t],tr)}function or(e,t,n){return`#${nr[[e,t,n].map(e=>e.toString(16).padStart(2,`0`)).join(``)]??nr[cr(e,t,n)]}`}function sr(e,t,{canvas:n,context:r,previewContext:i}){if(!n||!r||!i)return;let a=ar(e,t).flatMap(e=>{let t=Math.max(e.x,0),r=Math.min(e.x+e.width,n.width);return e.y>=0&&e.y<n.height&&t<r?[{...e,x:t,width:r-t}]:[]});if(a.length===0)return;let o=Math.min(...a.map(({x:e})=>e)),s=Math.min(...a.map(({y:e})=>e)),c=Math.max(...a.map(({x:e,width:t})=>e+t)),l=Math.max(...a.map(({y:e})=>e+1)),{data:u}=r.getImageData(o,s,c-o,l-s);a.forEach(({x:e,y:t,width:n})=>{for(let r=e;r<e+n;r++){let e=4*((t-s)*(c-o)+r-o);i.fillStyle=or(u[e],u[e+1],u[e+2]),i.fillRect(r,t,1,1)}})}function cr(e,t,n){let r=``,i=1/0;return Object.keys(nr).forEach(a=>{let{r:o,g:s,b:c}=I(`#${a}`),l=(e-o)**2+(t-s)**2+(n-c)**2;l<i&&(r=a,i=l)}),r}function lr(e,t,n){let r=Array.from({length:t},(e,t)=>t);if(t===e)return r;if(Math.abs(t-e)===1)return r.map(t=>Math.min(t,e-1));let i=Math.floor(e/2);if(t>e){let a=n===`columns`?Math.max(i-1,0):i;return r.map(n=>Math.floor((n*e+a)/t))}return r.map(r=>{let i=(r+1)*e-Math.floor(t/2),a=Math.floor(i/t);return i%t===0&&(n===`rows`||r===0)?a-1:a})}function ur(e,{width:t,height:n}){let r=dr(e.map(({x:e})=>e),t),i=dr(e.map(({y:e})=>e),n);return r.map((e,t)=>({x:e,y:i[t]}))}function dr(e,t){let n=Math.max(...e)-Math.min(...e)+3,r=10*t/n,i=r>=10?Math.floor(r):Math.ceil(r);return e.map(e=>Math.floor((e*i+5)/10))}function fr(e,t,n,r){let i=e.createImageData(n,r);return pr(mr(t),t.width,mr(i),n),i}function pr(e,t,n,r){let i=n.length/r,a=lr(t,r,`columns`),o=lr(e.length/t,i,`rows`);for(let s=0;s<i;s++){let i=o[s]*t;for(let t=0;t<r;t++)n[s*r+t]=e[i+a[t]]}}function mr({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}function hr(e,t){let{context:n,selection:r,colors:i}=e;n&&r&&!r.pixels&&(r.pixels=Cr(n,r,i.secondary),t||wr(n,r,i.secondary))}function gr(e,{x:t,y:n,width:r,height:i}){let{colors:a,context:o,drawOpaque:s,selection:c}=e;o&&c&&(hr(e,!1),c.pixels&&(c.path&&(c.path=ur(c.path,{width:r,height:i}),c.mask=ir(c.path,r,i),c.leftOutWhite={secondary:a.secondary,drawOpaque:s}),c.pixels=fr(o,c.pixels,r,i),Object.assign(c,{x:t,y:n,width:r,height:i})))}function _r(e,t){e.colors.secondary=t,e.selection&&(e.selection.leftOutWhite=void 0)}function vr(e){Tr(e)}function yr(e){let{colors:t,drawOpaque:n,previewContext:r,selection:i}=e;if(!r||!i?.pixels)return;M(r);let{x:a,y:o,pixels:s,mask:c}=i;if(n&&!c){r.putImageData(s,a,o);return}let{width:l,height:u}=s,d=r.createImageData(l,u),f=Er(i,t.secondary,n);for(let e=0;e<l*u;e++)if(!f(e)){let t=4*e;d.data.set(s.data.subarray(t,t+4),t)}r.putImageData(d,a,o)}function br(e){let t=!!e.selection?.pixels;return t&&(vr(e),M(e.previewContext)),e.selection=null,t}function xr(e){let t=!!e.selection?.pixels;return t&&(M(e.previewContext),e.history?.revert()),e.selection=null,t}function Sr(e){let{context:t,colors:n,previewContext:r,selection:i}=e;t&&i&&(i.pixels?M(r):wr(t,i,n.secondary),e.selection=null)}function Cr(e,{x:t,y:n,width:r,height:i,mask:a},o){let s=e.getImageData(t,n,r,i);if(a){let{r:e,g:t,b:n}=I(o);a.forEach((r,i)=>{r||s.data.set([e,t,n,255],4*i)})}return s}function wr(e,{x:t,y:n,width:r,height:i,mask:a},o){if(e.fillStyle=o,!a)e.fillRect(t,n,r,i);else for(let o=0;o<i;o++){let i=0;for(;i<r;){let s=i;for(;i<r&&a[o*r+i];)i++;i>s&&e.fillRect(t+s,n+o,i-s,1),i++}}}function Tr({colors:e,context:t,drawOpaque:n,selection:r}){if(!t||!r?.pixels)return;let{x:i,y:a,pixels:o,mask:s}=r;if(n&&!s){t.putImageData(o,i,a);return}let c=Math.max(0,i),l=Math.max(0,a),u=Math.min(t.canvas.width,i+o.width)-c,d=Math.min(t.canvas.height,a+o.height)-l;if(u<=0||d<=0)return;let f=Er(r,e.secondary,n),p=t.getImageData(c,l,u,d);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=(l+e-a)*o.width+c+t-i,r=4*n;f(n)||p.data.set(o.data.subarray(r,r+4),4*(e*u+t))}t.putImageData(p,c,l)}function Er(e,t,n){let{pixels:r,mask:i}=e,a=()=>!1,o=r&&!n?Or(r,t):a,s=r&&Dr(e,t,n)?Or(r,`#ffffff`):a;return e=>!!i&&!i[e]||o(4*e)||s(4*e)}function Dr(e,t,n){let r=e.leftOutWhite;if(!r)return!1;let i=I(t),a=I(r.secondary),o=r.drawOpaque===n&&i.r===a.r&&i.g===a.g&&i.b===a.b;return o||(e.leftOutWhite=void 0),o}function Or({data:e},t){let{r:n,g:r,b:i}=I(t);return t=>e[t]===n&&e[t+1]===r&&e[t+2]===i}var kr=2;function Ar({x:e,y:t,width:n,height:r},i){let a=e*i-kr,o=t*i-kr,s=(e+n)*i-1+kr,c=(t+r)*i-1+kr,l=a+Math.ceil((s-a+1)/2),u=o+Math.ceil((c-o+1)/2);return{left:a,top:o,right:s,bottom:c,middle:{x:l,y:u},patternOffset:{x:Fr(a,8),y:Fr(o-1,8)},handles:[{x:a,y:o},{x:l,y:o},{x:s,y:o},{x:a,y:u},{x:s,y:u},{x:a,y:c},{x:l,y:c},{x:s,y:c}]}}function jr({horizontal:e,vertical:t}){return e===`middle`&&t===`middle`}function Mr({left:e,top:t,right:n,bottom:r,middle:i},a){let o=Math.floor(a.x),s=Math.floor(a.y);if(o<e-1||o>n+1||s<t-1||s>r+1)return;let c=Pr(o,e,i.x,n),l=Pr(s,t,i.y,r);return c===void 0||l===void 0?{horizontal:`middle`,vertical:`middle`}:{horizontal:[`left`,`middle`,`right`][c],vertical:[`top`,`middle`,`bottom`][l]}}function Nr(e){let{horizontal:t,vertical:n}=e;return jr(e)?`move`:n===`middle`?`ew-resize`:t===`middle`?`ns-resize`:t===`left`==(n===`top`)?`nwse-resize`:`nesw-resize`}function Pr(e,t,n,r){return e===t||e===t+1?0:Math.abs(e-r)<=1?2:Math.abs(e-n)<=1?1:void 0}function Fr(e,t){return(e%t+t)%t}var Ir={horizontal:`middle`,vertical:`middle`};function Lr(e,t){return!!e&&Math.floor(e.x)===Math.floor(t.x)&&Math.floor(e.y)===Math.floor(t.y)}var Rr=class{constructor(){this.startPosition={x:0,y:0},this.scaledInDrag=!1,this.opensMenu=!1,this.ignoresDrag=!1}onPointerDown(e,t,n,r,i){let a=this.onScreen(e,t,n,i);this.pressPosition=a,this.grip=void 0,this.handle=void 0,this.opensMenu=r?.stroke.key===`secondary`,this.ignoresDrag=!1;let{selection:o}=n,s=this.hit(n,a);o&&s&&this.opensMenu?(this.ignoresDrag=!0,jr(s)&&this.requestMenu({x:e,y:t},!0,n)):o&&s?jr(s)?(this.grip={x:e-o.x,y:t-o.y},this.heldAt=a,this.scaledInDrag=!1,this.scaledAt=void 0):this.handle=s:(this.beginArea(e,t),br(n)&&n.history?.commit(),j(n.element))}onPointerMove(e,t,n,r,i){let{selection:a}=n,o=this.onScreen(e,t,n,i);this.ignoresDrag||(this.grip?(this.heldAt=o,Lr(this.scaledAt,o)||!a?.moving&&this.isAtPress(o)||this.moveSelection(e,t,n)):this.handle?(a?.outline||!this.isAtPress(o))&&this.showStretch(e,t,n):this.dragArea(e,t,n))}onPointerUp(e,t,n,r,i){let a=this.onScreen(e,t,n,i);if(this.ignoresDrag)return this.ignoresDrag=!1,!1;if(this.grip)return this.endMove(e,t,n,a),!1;if(this.handle)return this.endStretch(e,t,n,a),!1;let{element:o,previewContext:s}=n;M(s),P(o);let c=this.endArea(e,t,n);c&&(n.selection=c,j(o));let l=this.opensMenu&&this.getMenuPointAfterArea(n,e,t);l&&this.requestMenu(l,!1,n)}isDrawing(e){return!!e?.selection?.pixels}onFinish(e){this.grip=void 0,this.handle=void 0;let t=!!e.selection,n=br(e);return t&&j(e.element),n}onCancel(e){this.grip=void 0,this.handle=void 0;let t=!!e.selection,n=xr(e);return t&&j(e.element),n}onDragCancel(e){let{element:t,selection:n}=e;return this.ignoresDrag?(this.ignoresDrag=!1,!0):!this.handle||!n?!1:(this.handle=void 0,n.outline=void 0,P(t),j(t),!0)}getCursor(e,t,n,r){let i=this.grip?Ir:this.handle,a=this.onScreen(e,t,n,r),o=i??this.hit(n,a);return o&&Nr(o)}getMenuPointAfterArea(e,t,n){return{x:t,y:n}}requestMenu(e,t,{element:n}){this.opensMenu=!1,n?.dispatchEvent(new CustomEvent(`selection-menu`,{detail:{point:e,onPress:t}}))}beginArea(e,t){this.startPosition={x:e,y:t}}dragArea(e,t,n){let{element:r,previewContext:i}=n,a=this.getEndPosition(e,t,n);er(this.startPosition,a,i),N(this.startPosition,a,r)}endArea(e,t,n){let r=this.startPosition,i=this.getEndPosition(e,t,n);if(i.x!==r.x&&i.y!==r.y)return{x:Math.min(r.x,i.x),y:Math.min(r.y,i.y),width:Math.abs(i.x-r.x)+1,height:Math.abs(i.y-r.y)+1}}moveSelection(e,t,n){let{ctrlKey:r,element:i,selection:a,shiftKey:o}=n;if(!a||!this.grip)return;if(!a.moving){a.moving=!0;let e=r||o;a.pixels?e&&vr(n):hr(n,e),j(i)}let s=this.getScaleShift(a);a.x=e-this.grip.x-s.x,a.y=t-this.grip.y-s.y,this.scaledAt=void 0,o&&vr(n),i?.dispatchEvent(new CustomEvent(`selection-move`,{bubbles:!0,composed:!0}))}endMove(e,t,n,r){let{element:i,selection:a}=n,o=this.grip;!a||!o||(a.moving||e-o.x!==a.x||t-o.y!==a.y||!this.isAtPress(r))&&(Lr(this.scaledAt,r)||this.moveSelection(e,t,n),a.moving=!1,j(i)),this.grip=void 0}onScaleWhileHeld(){return this.grip?(this.scaledInDrag=!0,this.scaledAt=this.heldAt,!0):!1}getScaleShift({width:e,height:t}){return this.scaledInDrag?{x:Math.floor(e/2),y:Math.floor(t/2)}:{x:0,y:0}}showStretch(e,t,n){let{element:r,selection:i}=n;if(!i||!this.handle)return;let a=this.getStretchedBox(i,this.handle,e,t);i.outline=a,r?.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0})),gt(a.width,a.height,r),r?.dispatchEvent(new CustomEvent(`selection-move`,{bubbles:!0,composed:!0}))}endStretch(e,t,n,r){let{element:i,selection:a}=n,o=this.handle;if(this.handle=void 0,!a||!o)return;let s=!!a.outline||!this.isAtPress(r),c=this.getStretchedBox(a,o,e,t),l=c.x===a.x&&c.y===a.y&&c.width===a.width&&c.height===a.height;a.outline=void 0,s&&!l&&gr(n,c),P(i),j(i)}getStretchedBox({x:e,y:t,width:n,height:r},{horizontal:i,vertical:a},o,s){let c=e+n,l=t+r;return i===`right`?c=Math.max(o,e+1):i===`left`&&(e=Math.min(o,c-1)),a===`bottom`?l=Math.max(s,t+1):a===`top`&&(t=Math.min(s,l-1)),{x:e,y:t,width:c-e,height:l-t}}isAtPress(e){return Lr(this.pressPosition,e)}onScreen(e,t,{magnifierSize:n},r){return r??{x:e*n,y:t*n}}hit({magnifierSize:e,selection:t},n){if(t)return Mr(Ar(t,e),n)}getEndPosition(e,t,{canvas:n}){return n?{x:Math.max(0,Math.min(n.width-1,e)),y:Math.max(0,Math.min(n.height-1,t))}:{x:e,y:t}}};function zr({x:e,y:t,width:n,height:r}){return{x:e+n-1,y:t+r-1}}function Br({x:e,y:t},{width:n,height:r},i){let a=e+n>i.width?e-n:e,o=t+r>i.height?i.height-r:t;return{x:Math.max(0,Math.min(a,i.width-n)),y:Math.max(0,o)}}var Vr=class extends Rr{onFinish(e){return this.corners=void 0,super.onFinish(e)}onCancel(e){return this.corners=void 0,super.onCancel(e)}beginArea(e,t){this.corners=[{x:e,y:t}]}dragArea(e,t,n){let r=this.getPath(n);if(!r)return;let i=this.getCorner(e,t,n),a=Hr(r,i);a&&sr(a,i,n),N(r[0],i,n.element,!0)}endArea(e,t,n){let r=this.getPath(n);if(this.corners=void 0,r)return Hr(r,this.getCorner(e,t,n)),rr(r)}getMenuPointAfterArea({selection:e}){return e?zr(e):void 0}getPath({canvas:e}){let t=this.corners?.[0];return t&&(!e||t.x>=0&&t.y>=0&&t.x<e.width&&t.y<e.height)?this.corners:void 0}getCorner(e,t,{canvas:n}){return n?{x:Math.max(0,Math.min(n.width,e)),y:Math.max(0,Math.min(n.height,t))}:{x:e,y:t}}};function Hr(e,t){let n=e[e.length-1];if(t.x!==n.x||t.y!==n.y)return e.push(t),n}var Ur=class extends En{onPointerHover(e,t,{canvas:n,element:r,eraserSize:i,colors:a}){if(!n)return;let o=e>0&&e<n.width&&t>0&&t<n.height,[s,c,l]=this.getFillRectArgs(e,t,i),u=o?{x:s,y:c,size:l,color:a.secondary}:void 0;r?.dispatchEvent(new CustomEvent(`tool-cursor`,{detail:u,bubbles:!0,composed:!0}))}getFillRectArgs(e,t,n){let r=Math.floor(n/2);return[e-r,t-r,n,n]}getStroke(e,t,{eraserSize:n}){return Nn(e,t,{type:`square`,size:n})}paint(e,t,{stroke:n,fill:r}){n.key===`primary`?(t.fillStyle=r.value,Sn(e,t)):Gr(e,r.value,n.value,t)}},Wr=64;function Gr(e,t,n,r){let i=new Map;for(let t of Kr(e,r.canvas)){let e=Math.floor(t.y/Wr),n=i.get(e);n?n.push(t):i.set(e,[t])}let a=I(t),o=I(n);for(let e of i.values())qr(e,a,o,r)}function Kr(e,{width:t,height:n}){return e.flatMap(e=>{let r=Math.max(e.x,0),i=Math.min(e.x+e.width,t),a=Math.min(e.y+e.height,n),o=[];for(let t=Math.max(e.y,0);t<a&&r<i;t++)o.push({x:r,y:t,width:i-r,height:1});return o})}function qr(e,t,{r:n,g:r,b:i},a){let o=Math.min(...e.map(({x:e})=>e)),s=Math.min(...e.map(({y:e})=>e)),c=Math.max(...e.map(e=>e.x+e.width))-o,l=Math.max(...e.map(({y:e})=>e))+1-s,u=a.getImageData(o,s,c,l),{data:d}=u;for(let a of e)for(let e=a.x;e<a.x+a.width;e++){let l=4*((a.y-s)*c+(e-o));d[l]===t.r&&d[l+1]===t.g&&d[l+2]===t.b&&(d[l]=n,d[l+1]=r,d[l+2]=i)}a.putImageData(u,o,s)}function Jr(e){return((e+3)%8+8)%8<4}function Yr(e,t){let n=Math.min(e.x,t.x),r=Math.max(e.x,t.x),i=Math.min(e.y,t.y),a=Math.max(e.y,t.y),o=new Map,s=(e,t)=>{let n=`${e},${t}`;o.has(n)?o.delete(n):o.set(n,{x:e,y:t})};for(let e=n;e<r;e++)Jr(e)&&(s(e,i),s(e,a));for(let e=i;e<=a;e++)Jr(e)&&s(r,e);let[c,l]=[i+2,a-1];for(let e=Math.min(c,l+1);e<=Math.max(l,c-1);e++)Jr(e)&&s(n,e);return[...o.values()]}function Xr(e,t,n,r){if(!n||!r)return;M(r);let i=Math.min(e.x,t.x),a=Math.min(e.y,t.y),o=Math.abs(t.x-e.x)+1,s=Math.abs(t.y-e.y)+1,c=Math.max(s,2),l=[{x:i,y:a,width:o,height:1},{x:i,y:a+s-1,width:o,height:1},{x:i,y:a,width:1,height:c},{x:i+o-1,y:a,width:1,height:c}].map(e=>({...e,data:n.getImageData(e.x,e.y,e.width,e.height).data}));for(let n of Yr(e,t)){let e=l.find(({x:e,y:t,width:r,height:i})=>Zr(n,e,t,r,i)),{width:t,height:i}=r.canvas;if(e&&Zr(n,0,0,t,i)){let t=4*(n.x-e.x+(n.y-e.y)*e.width),[i,a,o]=e.data.slice(t,t+3);r.fillStyle=`rgb(${255-i} ${255-a} ${255-o})`,r.fillRect(n.x,n.y,1,1)}}}function Zr({x:e,y:t},n,r,i,a){return e>=n&&t>=r&&e<n+i&&t<r+a}function L(e){e.view.textToolbar=e.text.showToolbar&&e.text.active}function Qr(e,t,n,r,i){let a=i??{x:0,y:0,...r},[o,s]=ti(e.x,Math.max(a.x,t.x),n.width,ei(a.x+a.width,r.width)),[c,l]=ti(e.y,Math.max(a.y,t.y),n.height,ei(a.y+a.height,r.height));return{x:o,y:c,width:s,height:l}}function $r(e,t,n){let r=n??{x:0,y:0,...t},i=(e,t,n,r)=>Math.max(t,Math.min(n,r,e));return{x:i(e.x,r.x,r.x+r.width,t.width-1),y:i(e.y,r.y,r.y+r.height,t.height-1)}}function ei(e,t){return e>=t?t+1:e}function ti(e,t,n,r){let i=Math.min(e,t),a=Math.max(Math.abs(t-e),n);return[i,Math.min(a,r-i)]}function ni(e){let{active:t,x:n,y:r,width:i,height:a}=e;if(t&&n!==void 0&&r!==void 0&&i!==void 0&&a!==void 0)return{x:n,y:r,width:i,height:a}}function ri(e){let t=`"`;for(let n of e){let e=n.codePointAt(0)??0;t+=e===0?`�`:e<=31||e===127?`\\${e.toString(16)} `:n===`"`||n===`\\`?`\\${n}`:n}return`${t}"`}function ii({font:e,size:t,bold:n,italic:r}){return`${r?`italic `:``}${n?`bold `:``}${t}px ${ri(e)}`}function ai(e,t){e.font=ii(t);let n=e.measureText(``);return typeof n.fontBoundingBoxAscent==`number`&&typeof n.fontBoundingBoxDescent==`number`?n.fontBoundingBoxAscent+n.fontBoundingBoxDescent:t.size*1.2}var oi={a:64,b:14,c:27,d:35,e:100,f:20,g:14,h:42,i:63,j:3,k:6,l:35,m:20,n:56,o:56,p:17,q:4,r:49,s:56,t:71,u:31,v:10,w:18,x:3,y:18,z:2," ":166};function si(e,t){e.font=ii(t);let n=Object.entries(oi).reduce((t,[n,r])=>t+e.measureText(n).width*r,0);return Math.round(n/1e3)}function ci(e,t){return{width:5*si(e,t),height:Math.ceil(ai(e,t))}}function li({element:e}){return e?.scrollPosition??{x:0,y:0}}function ui(e){let{canvas:t,element:n}=e,r={width:t?.width??0,height:t?.height??0},i=n?.viewSize;if(!i)return{x:0,y:0,...r};let a=li(e),[o,s]=di(a.x,i.width,r.width),[c,l]=di(a.y,i.height,r.height);return{x:o,y:c,width:s,height:l}}function di(e,t,n){let r=Math.max(0,e-3),i=Math.min(n,e+t-3);return[r,Math.max(0,i-r)]}var fi=class{onPointerDown(e,t,n){this.press={x:e,y:t},N(this.press,this.press,n.element)}onPointerMove(e,t,n){let{canvas:r,context:i,element:a,previewContext:o}=n;if(!this.press||!r)return;let s=ui(n),c=$r({x:e,y:t},r,s);Xr(this.press,c,i,o),N(this.press,c,a)}onPointerUp(e,t,n){let{canvas:r,element:i,previewContext:a,text:o}=n;M(a);let s=this.press;if(this.press=void 0,!s||!r||!a)return;let c=Qr(s,{x:e,y:t},ci(a,o),r,ui(n));Object.assign(o,c,{active:!0}),L(n),j(i)}onDragCancel({element:e,previewContext:t}){return this.press=void 0,M(t),P(e),!0}onFinish({element:e}){return e?.endText?.(),!1}};function pi({element:e}){return e?.isPointerHeld??!1}function mi(e,t,n,r){let i=Math.min(n.width,Math.floor(t.width/r)),a=Math.min(n.height,Math.floor(t.height/r));return{x:hi(e.x,i,n.width),y:hi(e.y,a,n.height),width:i,height:a}}function hi(e,t,n){return Math.max(0,Math.min(n-t,e-Math.floor(t/2)))}function gi(e){return{x:e.x+1,y:e.y+1}}function _i(e,t){e.magnifierSize=t,t!==1&&(e.previousMagnifierSize=t)}function vi({element:e},t){e?.dispatchEvent(new CustomEvent(`scroll-picture`,{detail:t,bubbles:!0,composed:!0}))}function yi(e){e.magnifierSize=1,e.previousMagnifierSize=4,vi(e,{x:0,y:0})}var bi=class{onPointerHover(e,t,n){xi(n,pi(n)?void 0:this.getFrame({x:e,y:t},n))}onPointerDown(e,t,n){if(xi(n,void 0),n.magnifierSize!==1){_i(n,1),j(n.element);return}let r=this.getFrame({x:e,y:t},n);r&&(vi(n,gi(r)),_i(n,n.previousMagnifierSize),j(n.element))}onPointerUp(e,t,n){this.chooseToolBefore(n)}onDragCancel(e){return e.tool.instance===this&&this.chooseToolBefore(e),!0}chooseToolBefore(e){e.tool=e.previousEditingTool,j(e.element)}getFrame(e,{canvas:t,element:n,magnifierSize:r,previousMagnifierSize:i}){let a=n?.viewSize;if(!t||!a||r!==1)return;let{width:o,height:s}=t;return e.x>=0&&e.x<o&&e.y>=0&&e.y<s?mi(e,a,{width:o,height:s},i):void 0}};function xi({element:e},t){e?.dispatchEvent(new CustomEvent(`magnifier-frame`,{detail:t??null,bubbles:!0,composed:!0}))}var Si={tooltip:`Free-Form Select`,helpText:`Selects a free-form part of the picture to move, copy, or edit.`,imagePosition:`0 0`,instance:new Vr,cursor:`crosshair`},Ci={tooltip:`Select`,helpText:`Selects a rectangular part of the picture to move, copy, or edit.`,imagePosition:`-16px 0`,instance:new Rr,cursor:`crosshair`},wi={tooltip:`Eraser/Color Eraser`,helpText:`Erases a portion of the picture, using the selected eraser shape.`,imagePosition:`-32px 0`,instance:new Ur,cursor:`none`,size:`eraser`},Ti={tooltip:`Fill With Color`,helpText:`Fills an area with the current drawing color.`,imagePosition:`-48px 0`,instance:new Mn},Ei={tooltip:`Pick Color`,helpText:`Picks up a color from the picture for drawing.`,imagePosition:`-64px 0`,instance:new pt},Di={tooltip:`Magnifier`,helpText:`Changes the magnification.`,imagePosition:`-80px 0`,instance:new bi,cursor:`zoom-in`},Oi={tooltip:`Pencil`,helpText:`Draws a free-form line one pixel wide.`,imagePosition:`-96px 0`,instance:new Dn,size:`pencil`},ki={tooltip:`Brush`,helpText:`Draws using a brush with the selected shape and size.`,imagePosition:`-112px 0`,instance:new Rn,size:`brush`},Ai={tooltip:`Airbrush`,helpText:`Draws using an airbrush of the selected size.`,imagePosition:`-128px 0`,instance:new ft,size:`airbrush`},ji={tooltip:`Text`,helpText:`Inserts text into the picture.`,imagePosition:`-144px 0`,instance:new fi,cursor:`crosshair`},Mi={tooltip:`Line`,helpText:`Draws a straight line with the selected line width.`,imagePosition:`-160px 0`,instance:new $n,size:`line-width`},Ni={tooltip:`Curve`,helpText:`Draws a curved line with the selected line width.`,imagePosition:`-176px 0`,instance:new qn,size:`line-width`},Pi={tooltip:`Rectangle`,helpText:`Draws a rectangle with the selected fill style.`,imagePosition:`-192px 0`,instance:new Xn,size:`line-width`},Fi={tooltip:`Polygon`,helpText:`Draws a polygon with the selected fill style.`,imagePosition:`-208px 0`,instance:new Ht,size:`line-width`},Ii={tooltip:`Ellipse`,helpText:`Draws an ellipse with the selected fill style.`,imagePosition:`-224px 0`,instance:new Zn,size:`line-width`},Li={tooltip:`Rounded Rectangle`,helpText:`Draws a rounded rectangle with the selected fill style.`,imagePosition:`-240px 0`,instance:new Qn,size:`line-width`},Ri=[Si,Ci,wi,Ti,Ei,Di,Oi,ki,Ai,ji,Mi,Ni,Pi,Fi,Ii,Li];function zi(e){return![Si,Ci,ji,Ei,Di].includes(e)}var Bi={primary:`#000000`,secondary:`#FFFFFF`},Vi=`#000000.#808080.#800000.#808000.#008000.#008080.#000080.#800080.#808040.#004040.#0080FF.#004080.#4000FF.#804000.#FFFFFF.#C0C0C0.#FF0000.#FFFF00.#00FF00.#00FFFF.#0000FF.#FF00FF.#FFFF80.#00FF80.#80FFFF.#8080FF.#FF0080.#FF8040`.split(`.`),R={lineWidth:1,colors:{...Bi},palette:[...Vi],selectedPaletteIndex:0,previewColor:null,drawOpaque:!0,pencilSize:1,eraserSize:8,magnifierSize:1,previousMagnifierSize:4,showGrid:!1,brush:{type:`circle`,size:4},airbrushSize:9,fillStyle:{stroke:!0,fill:!1},tool:Oi,previousEditingTool:Oi,shiftKey:!1,ctrlKey:!1,selection:null,view:{statusBar:!0,colorBox:!0,toolBox:!0,textToolbar:!1},document:{title:`untitled`,dirty:!1},text:{active:!1,font:`Arial`,size:12,showToolbar:!0,bold:!1,italic:!1,underline:!1},element:null,previewCanvas:null,previewContext:null,canvas:null,context:null,history:null},Hi=[8,9,10,11,12,14,16,18,20,22,24,26,28,36,48,72],Ui=[`Arial`,`Verdana`,`Tahoma`,`Trebuchet MS`,`Times New Roman`,`Georgia`,`Garamond`,`Courier New`,`Brush Script MT`],Wi;async function Gi(){return Wi||Promise.resolve([...Ui])}function Ki(){return!Wi&&`queryLocalFonts`in window&&(Wi=qi(),!0)}async function qi(){let e=[];for await(let t of await window.queryLocalFonts())e.push(t.family);return e.filter((t,n)=>e.indexOf(t)===n)}var Ji=class extends x{constructor(...e){super(...e),this.drawingContext=R,this.fonts=[],this.fontSizes=Hi}static get styles(){return o`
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
    `}async firstUpdated(e){super.firstUpdated(e),this.fonts=await Gi(),this.addEventListener(`close`,()=>{this.drawingContext.text.showToolbar=!1,L(this.drawingContext),j(this)})}updateFont(e){this.drawingContext.text.font=e.target.value,j(this)}updateSize(e){this.drawingContext.text.size=parseInt(e.target.value),j(this)}toggle(e){this.drawingContext.text[e]=!this.drawingContext.text[e],j(this)}render(){return this.drawingContext.view.textToolbar?g`
      <paint-window caption="Fonts" tool close>
        <div class="content">
          <select
            class="font-list"
            @click="${()=>this.onFontListClick()}"
            @change="${e=>this.updateFont(e)}"
          >
            ${this.fonts.map(e=>g` <option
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
            ${this.fontSizes.map(e=>g` <option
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
    `:g``}async onFontListClick(){Ki()&&(this.fonts=await Gi())}};E([C({type:Object})],Ji.prototype,`drawingContext`,void 0),E([w()],Ji.prototype,`fonts`,void 0),Ji=E([S(`paint-dialog-text-toolbar`)],Ji);function Yi(e=document){let t=e.activeElement;for(;t?.shadowRoot?.activeElement;)t=t.shadowRoot.activeElement;return t}var z=class extends x{constructor(...e){super(...e),this.prompt=``,this.title=``,this.icon=null,this.layout=`ok`,this.previousFocus=null,this.keyDownListener=e=>this.onKeyDown(e)}static get styles(){return o`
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
    `}connectedCallback(){super.connectedCallback(),this.previousFocus=Yi(),window.addEventListener(`keydown`,this.keyDownListener,!0)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this.keyDownListener,!0)}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>{this.window?.center(),this.shadowRoot?.querySelector(`paint-button`)?.focus()})}onKeyDown(e){e.key===`Escape`?(e.preventDefault(),e.stopImmediatePropagation(),this.onClose(this.layout===`ok`?`ok`:`cancel`)):e.key===`Tab`&&(e.preventDefault(),e.stopImmediatePropagation(),this.focusNextButton(e.shiftKey?-1:1))}focusNextButton(e){tt([...this.shadowRoot?.querySelectorAll(`paint-button`)??[]],this.shadowRoot?.activeElement,e)?.focus()}onWindowClose(e){e.stopPropagation(),this.onClose()}render(){return g`
      <paint-window
        caption="${this.title}"
        close
        role="alertdialog"
        aria-describedby="prompt"
        @close="${this.onWindowClose}"
      >
        <div class="content">
          ${this.getIcon()}
          <div class="prompt" id="prompt">${this.prompt}</div>
          <div class="buttons">${this.getDialogLayout()}</div>
        </div>
      </paint-window>
    `}getIcon(){return this.icon===`warning`?g` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAElBMVEUAAAAAAAAAgACAgIDAwMD//wCJvpKsAAAAAXRSTlMAQObYZgAAAIxJREFUKJFlj9EJAjAMREN1gXy4gf0vZAGhOoCQ7L+KNpWkZ+6vD+71QrRzJ0yzxz+YA0A3LUCwYTYLGNAwlDgQaDBImr35dkq6Ay1ADsUCKQkworGBFiC5W/mV5yywhoVk7TayPMeBZ0uaZWYCtpB4w7/9SQBIKDgkp9MlHYAWIHR9nplfq2CILvAeH0wjUtKxjmmsAAAAAElFTkSuQmCC"
      />`:this.icon===`question`?g` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAAD1BMVEX///////8AAP/AwMAAAACA2A1yAAAAAXRSTlMAQObYZgAAAIJJREFUeNqtk8EKwyAUBLPu/v83F5LQTacWC8lcPMyoCM/tOZIy1brwnUQg0+3jhIdE9S0UBoNBDI9AsXlB1500OIwY2NdA9Q2MYNQ3gF8HWgSaBKWeQWHAO+C9fRR4wz8Bx6k+9fOJ8s7PmawveUtoHHLKeiaBBkex+l8IiO2bBXkBpqwEhmxT96QAAAAASUVORK5CYII="
      />`:this.icon===`error`?g` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAAD1BMVEUAAAD/AAD///+AAACAgICtm8JGAAAAAXRSTlMAQObYZgAAAKNJREFUeNp1UcENxCAMi0QXMExQJrgqDIDU7D/TKSRQLtX5FRsbEkKkSMz8oQd8ASi8eIJhetLlQnFlcqD8BFZoF5on8mAnULoZ6gkgV8skLbWuKjd31NPV1sejSoZBLxldVAU2IVczoIj36Yb/wivyXCrxWYmNSWxdwnCth/Glhw96C+GT1bCvoZlA9wqILebwVYobiI6bmdvDicSw7f+Qef4FegMs5RkDsM0AAAAASUVORK5CYII="
      />`:g``}getDialogLayout(){if(this.layout===`ok`)return g` <paint-button
        @click="${()=>this.onClose(`ok`)}"
        tabindex="0"
        >OK
      </paint-button>`;if(this.layout===`yes-no-cancel`)return g`
        <paint-button @click="${()=>this.onClose(`yes`)}" tabindex="0"
          >${O(`Yes`,`Y`)}
        </paint-button>
        <paint-button @click="${()=>this.onClose(`no`)}" tabindex="0"
          >${O(`No`,`N`)}
        </paint-button>
        <paint-button @click="${()=>this.onClose(`cancel`)}" tabindex="0"
          >Cancel
        </paint-button>
      `;throw Error(`Unsupported Layout.`)}onClose(e){let t=this.previousFocus;this.dispatchEvent(new CustomEvent(`close`,{detail:e})),t instanceof HTMLElement&&t.isConnected&&t.focus()}};E([C({type:String})],z.prototype,`prompt`,void 0),E([C({type:String})],z.prototype,`title`,void 0),E([C({type:String})],z.prototype,`icon`,void 0),E([C({type:String})],z.prototype,`layout`,void 0),E([T(`paint-window`)],z.prototype,`window`,void 0),z=E([S(`paint-dialog-message-box`)],z);var Xi,Zi=Xi=class extends x{static get styles(){return o`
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
    `}constructor(){super(),this.caption=``,this.help=!1,this.close=!1,this.position={x:100,y:50},this.mousePosition=null,this.pointerMoveListener=this.onPointerMove.bind(this),this.pointerUpListener=this.onPointerUp.bind(this),document.addEventListener(`pointermove`,this.pointerMoveListener),document.addEventListener(`pointerup`,this.pointerUpListener),this.moveWindow()}render(){return g`
      <div class="wrapper">
        <div class="title-bar" @pointerdown="${this.onPointerDown}">
          <span class="title">${this.caption}</span>
          ${this.help?g`<paint-window-title-bar-button
                help
              ></paint-window-title-bar-button>`:``}
          ${this.close?g`<paint-window-title-bar-button
                close
                @click="${this.onClose}"
              ></paint-window-title-bar-button>`:``}
        </div>
        <div class="content">
          <slot></slot>
        </div>
      </div>
    `}connectedCallback(){super.connectedCallback(),this.hasAttribute(`tool`)||(this.hasAttribute(`role`)||this.setAttribute(`role`,`dialog`),this.setAttribute(`aria-modal`,`true`))}updated(e){super.updated(e),e.has(`caption`)&&this.hasAttribute(`role`)&&this.setAttribute(`aria-label`,this.caption)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointermove`,this.pointerMoveListener),document.removeEventListener(`pointerup`,this.pointerUpListener)}onPointerDown({clientX:e,clientY:t}){this.mousePosition={clientX:e,clientY:t}}onPointerMove({clientX:e,clientY:t}){if(this.mousePosition){e=Xi.clamp(e,0,innerWidth),t=Xi.clamp(t,0,innerHeight);let n=e-this.mousePosition.clientX,r=t-this.mousePosition.clientY;this.position.x=this.position.x+n,this.position.y=this.position.y+r,this.mousePosition={clientX:e,clientY:t},this.moveWindow()}}static clamp(e,t,n){return Math.min(Math.max(e,t),n)}onPointerUp(){this.mousePosition=null}center(){let{width:e,height:t}=this.getBoundingClientRect();this.position={x:(innerWidth-e)/2,y:(innerHeight-t)/2},this.moveWindow()}moveWindow(){this.style.transform=`translate(${this.position.x}px, ${this.position.y}px)`}onClose(){this.dispatchEvent(new CustomEvent(`close`,{bubbles:!0,composed:!0}))}};E([C({type:String})],Zi.prototype,`caption`,void 0),E([C({type:Boolean})],Zi.prototype,`help`,void 0),E([C({type:Boolean})],Zi.prototype,`close`,void 0),Zi=Xi=E([S(`paint-window`)],Zi);var Qi=class extends x{static get styles(){return o`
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
    `}constructor(){super(),this.help=!1,this.close=!1,this.addEventListener(`pointerdown`,e=>{e.stopPropagation()})}render(){return g` <div class="wrapper">${this.getButton()}</div> `}getButton(){if(this.help)return g`
        <svg viewBox="0 0 6 9" width="6" height="9">
          <path d="M0,1h1V0h4v1h1v2H5v1H4v2H2V4h1V3h1V1H2v2H0V1z" />
          <path d="M2,7h2v2H2V7z" />
        </svg>
      `;if(this.close)return g`
        <svg viewBox="0 0 8 9" width="8" height="9">
          <path
            d="M0,1h2v1h1v1h2V2h1V1h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V7H5V6H3v1H2v1H0V7h1V6h1V5h1V4H2V3H1V2H0V1z"
          />
        </svg>
      `}};E([C({type:Boolean})],Qi.prototype,`help`,void 0),E([C({type:Boolean})],Qi.prototype,`close`,void 0),Qi=E([S(`paint-window-title-bar-button`)],Qi);var $i=typeof navigator<`u`&&navigator.userAgent.toLowerCase().indexOf(`firefox`)>0;function ea(e,t,n,r){e.addEventListener?e.addEventListener(t,n,r):e.attachEvent&&e.attachEvent(`on${t}`,n)}function B(e,t,n,r){e&&(e.removeEventListener?e.removeEventListener(t,n,r):e.detachEvent&&e.detachEvent(`on${t}`,n))}function ta(e,t){let n=t.slice(0,t.length-1),r=[];for(let t=0;t<n.length;t++)r.push(e[n[t].toLowerCase()]);return r}function na(e){typeof e!=`string`&&(e=``),e=e.replace(/\s/g,``);let t=e.split(`,`),n=t.lastIndexOf(``);for(;n>=0;)t[n-1]+=`,`,t.splice(n,1),n=t.lastIndexOf(``);return t}function ra(e,t){let n=e.length>=t.length?e:t,r=e.length>=t.length?t:e,i=!0;for(let e=0;e<n.length;e++)r.indexOf(n[e])===-1&&(i=!1);return i}function ia(e,t,n){let r=e.keyCode||e.which||e.charCode;if(r&&e.code&&/^Numpad/.test(e.code))return e.code===`NumpadEnter`&&`num_enter`in t?t.num_enter:r;if(e.key){let r=e.key.toLowerCase();if(r in t)return t[r];if(r in n)return n[r];if(/^[0-9]$/.test(e.key))return e.key.charCodeAt(0);if(/^[a-z]$/i.test(e.key))return e.key.toUpperCase().charCodeAt(0)}return e.code&&/^Key[A-Z]$/.test(e.code)&&(r=e.code.charCodeAt(3)),r}var aa={backspace:8,"⌫":8,tab:9,clear:12,enter:13,"↩":13,return:13,esc:27,escape:27,space:32,left:37,up:38,right:39,down:40,arrowup:38,arrowdown:40,arrowleft:37,arrowright:39,del:46,delete:46,ins:45,insert:45,home:36,end:35,pageup:33,pagedown:34,capslock:20,num_0:96,num_1:97,num_2:98,num_3:99,num_4:100,num_5:101,num_6:102,num_7:103,num_8:104,num_9:105,num_multiply:106,num_add:107,num_enter:108,num_subtract:109,num_decimal:110,num_divide:111,"⇪":20,",":188,".":190,"/":191,"`":192,"-":$i?173:189,"=":$i?61:187,";":$i?59:186,"'":222,"{":219,"}":221,"[":219,"]":221,"\\":220},V={"⇧":16,shift:16,"⌥":18,alt:18,option:18,"⌃":17,ctrl:17,control:17,"⌘":91,cmd:91,meta:91,command:91},oa={16:`shiftKey`,18:`altKey`,17:`ctrlKey`,91:`metaKey`,shiftKey:16,ctrlKey:17,altKey:18,metaKey:91},H={16:!1,18:!1,17:!1,91:!1},U={};for(let e=1;e<20;e++)aa[`f${e}`]=111+e;var W=[],sa=new Map,ca=new WeakMap,la=null,ua=null,da=null,fa=`all`,G=new Map,K=e=>aa[e.toLowerCase()]||V[e.toLowerCase()]||e.toUpperCase().charCodeAt(0),pa=e=>Object.keys(aa).find(t=>aa[t]===e),ma=e=>Object.keys(V).find(t=>V[t]===e),ha=e=>{fa=e||`all`},ga=()=>fa||`all`,_a=()=>W.slice(0),va=()=>W.map(e=>pa(e)||ma(e)||String.fromCharCode(e)),ya=()=>{let e=[];return Object.keys(U).forEach(t=>{U[t].forEach(({key:t,scope:n,mods:r,shortcut:i,splitKey:a})=>{e.push({scope:n,shortcut:i,mods:r,keys:t.split(a).map(e=>K(e))})})}),e},ba=e=>{let t=e.composedPath&&e.composedPath()[0]||e.target||e.srcElement,{tagName:n}=t,r=!0,i=n===`INPUT`&&![`checkbox`,`radio`,`range`,`button`,`file`,`reset`,`submit`,`color`].includes(t.type);return(t.isContentEditable||(i||n===`TEXTAREA`||n===`SELECT`)&&!t.readOnly)&&(r=!1),r},xa=e=>(typeof e==`string`&&(e=K(e)),W.indexOf(e)!==-1),Sa=(e,t)=>{let n,r;e||=ga();for(let t in U)if(Object.prototype.hasOwnProperty.call(U,t))for(n=U[t],r=0;r<n.length;)n[r].scope===e?n.splice(r,1).forEach(({element:e})=>ja(e)):r++;ga()===e&&ha(t||`all`)};function Ca(){sa.clear()}function wa(e){let t=ca.get(e);if(t!==void 0)return t;let n=e.code,r=n?sa.get(n):void 0,i=r===void 0?ia(e,aa,V):r;return ca.set(e,i),i}function Ta(e){let t=wa(e);e.key&&e.key.toLowerCase()===`capslock`&&(t=K(e.key));let n=W.indexOf(t);if(n>=0&&W.splice(n,1),e.key&&e.key.toLowerCase()===`meta`?(W.splice(0,W.length),Ca()):e.code&&sa.delete(e.code),(t===93||t===224)&&(t=91),t in H){H[t]=!1;for(let e in V)V[e]===t&&(q[e]=!1)}}var Ea=(e,...t)=>{if(e===void 0)Object.keys(U).forEach(e=>{Array.isArray(U[e])&&U[e].forEach(e=>Da(e)),delete U[e]}),ja(null);else if(Array.isArray(e))e.forEach(e=>{e.key&&Da(e)});else if(typeof e==`object`)e.key&&Da(e);else if(typeof e==`string`){let[n,r]=t;typeof n==`function`&&(r=n,n=``),Da({key:e,scope:n,method:r,splitKey:`+`})}},Da=({key:e,scope:t,method:n,splitKey:r=`+`})=>{na(e).forEach(e=>{let i=e.split(r),a=i[i.length-1],o=a===`*`?`*`:K(a);if(!U[o])return;t||=ga();let s=i.map(K),c=[];U[o]=U[o].filter(e=>{let r=(!n||e.method===n)&&e.scope===t&&ra(e.key.split(e.splitKey).map(K),s);return r&&c.push(e.element),!r}),c.forEach(e=>ja(e))})};function Oa(e,t,n,r,i,a){if(t.element!==r)return;let o,s=t.mods.length===0&&t.key.split(t.splitKey).length===1&&K(t.key)in H;if(t.scope===n||t.scope===`all`){o=t.mods.length>0;for(let e in a)Object.prototype.hasOwnProperty.call(a,e)&&(!a[e]&&t.mods.indexOf(+e)>-1||a[e]&&t.mods.indexOf(+e)===-1)&&(o=!1);(t.mods.length===0&&(s||!a[16]&&!a[18]&&!a[17]&&!a[91])||o||t.shortcut===`*`)&&(t.keys=[],t.keys=t.keys.concat(i),t.method(e,t)===!1&&(e.preventDefault?e.preventDefault():e.returnValue=!1,e.stopPropagation&&e.stopPropagation(),e.cancelBubble&&=!0))}}function ka(e,t){let n=U[`*`],r=wa(e);if(e.key&&e.key.toLowerCase()===`capslock`||!(q.filter||ba).call(this,e))return;if((r===93||r===224)&&(r=91),e.type===`keydown`&&e.code&&r!==229&&!sa.has(e.code)&&sa.set(e.code,r),W.indexOf(r)===-1&&r!==229&&W.push(r),[`metaKey`,`ctrlKey`,`altKey`,`shiftKey`].forEach(t=>{let n=oa[t];e[t]&&W.indexOf(n)===-1?W.push(n):!e[t]&&W.indexOf(n)>-1?W.splice(W.indexOf(n),1):t===`metaKey`&&e[t]&&(W=W.filter(e=>e in oa||e===r))}),r in H){H[r]=!0;for(let t in V)Object.prototype.hasOwnProperty.call(V,t)&&(q[t]=e[oa[V[t]]]);if(!n&&!(r in U))return}for(let t in H)Object.prototype.hasOwnProperty.call(H,t)&&(H[t]=e[oa[t]]);e.getModifierState&&(!e.altKey||e.ctrlKey)&&e.getModifierState(`AltGraph`)&&(W.indexOf(17)===-1&&W.push(17),W.indexOf(18)===-1&&W.push(18),H[17]=!0,H[18]=!0);let i=e.type===`keyup`?W.slice():W,a=H;if(e.type===`keyup`){a={};for(let e in H)Object.prototype.hasOwnProperty.call(H,e)&&(a[e]=H[e])}e.type===`keyup`&&r in H&&(i.indexOf(r)===-1&&i.push(r),a[r]=!0),e.type===`keyup`&&Ta(e);let o=ga();if(n)for(let r=0;r<n.length;r++)(e.type===`keydown`&&n[r].keydown||e.type===`keyup`&&n[r].keyup)&&Oa(e,n[r],o,t,i,a);if(!(r in U))return;let s=U[r],c=s.length;for(let n=0;n<c;n++)if((e.type===`keydown`&&s[n].keydown||e.type===`keyup`&&s[n].keyup)&&s[n].key){let r=s[n],{splitKey:c}=r,l=r.key.split(c),u=[];for(let e=0;e<l.length;e++)u.push(K(l[e]));u.sort().join(``)===i.slice().sort().join(``)&&Oa(e,r,o,t,i,a)}}var q=function e(t,n,r){W=[],Ca();let i=na(t),a=[],o=`all`,s=document,c=0,l=!1,u=!0,d=`+`,f=!1,p=!1;if(r===void 0&&typeof n==`function`&&(r=n),Object.prototype.toString.call(n)===`[object Object]`){let e=n;e.scope&&(o=e.scope),e.element&&(s=e.element),e.keyup&&(l=e.keyup),e.keydown!==void 0&&(u=e.keydown),e.capture!==void 0&&(f=e.capture),typeof e.splitKey==`string`&&(d=e.splitKey),e.single===!0&&(p=!0)}for(typeof n==`string`&&(o=n),p&&Ea({key:t,scope:o,splitKey:d});c<i.length;c++){let e=i[c].split(d);a=[],e.length>1&&(a=ta(V,e));let t=e[e.length-1];t=t===`*`?`*`:K(t),t in U||(U[t]=[]),U[t].push({keyup:l,keydown:u,scope:o,mods:a,shortcut:i[c],method:r,key:i[c],splitKey:d,element:s})}if(s!==void 0&&typeof window<`u`){if(!G.has(s)){let e=(e=window.event)=>ka(e,s),t=(e=window.event)=>{ka(e,s),Ta(e)};G.set(s,{keydownListener:e,keyupListenr:t,capture:f}),ea(s,`keydown`,e,f),ea(s,`keyup`,t,f)}if(!la){let t=t=>{if(t.target===window){W=[],Ca();for(let e in H)H[e]=!1;for(let t in V)e[t]=!1}};la={listener:t,capture:f},ea(window,`focus`,t,f),ea(window,`blur`,t,f)}if(!ua&&typeof document<`u`){let t=()=>{W=[],Ca();for(let e in H)H[e]=!1;for(let t in V)e[t]=!1},n=t,r=t;document.addEventListener(`fullscreenchange`,n),document.addEventListener(`webkitfullscreenchange`,r),ua={fullscreen:n,webkit:r}}da||(da=()=>{W=[],Ca();for(let e in H)H[e]=!1;for(let t in V)e[t]=!1},ea(window,`afterprint`,da))}};function Aa(e,t=`all`){let n=W,r={};for(let e in H)r[e]=H[e];let i={};for(let e in V)i[e]=q[e];let a=Object.values(U).flat(),o=a.find(n=>n.scope===t&&n.shortcut===e)||a.find(e=>e.scope===t&&e.shortcut===`*`),s=e.split(o?o.splitKey:`+`),c=s[s.length-1],l=K(c),u=/^[a-z]$/i.test(c)?`Key${c.toUpperCase()}`:/^[0-9]$/.test(c)?`Digit${c}`:``;try{W=s.map(K);for(let e in H)H[e]=W.indexOf(Number(e))!==-1;for(let e in V)q[e]=H[V[e]];Object.keys(U).forEach(n=>{U[n].filter(n=>n.scope===t&&(n.shortcut===e||n.shortcut===`*`)).forEach(e=>{if(e&&typeof e.method==`function`){let t;try{t=document.createEvent(`KeyboardEvent`)}catch{t=document.createEvent(`Event`)}t.initKeyboardEvent?t.initKeyboardEvent(`keydown`,!1,!0,window,c,0,H[17],H[18],H[16],H[91]):t.initEvent(`keydown`,!1,!0),Object.defineProperties(t,{key:{value:c},code:{value:u},keyCode:{value:l},which:{value:l},target:{value:e.element},ctrlKey:{value:H[17]},altKey:{value:H[18]},shiftKey:{value:H[16]},metaKey:{value:H[91]}}),e.keys=W.slice(0),e.method(t,e)}})})}finally{W=n;for(let e in H)H[e]=r[e];for(let e in V)q[e]=i[e]}}function ja(e){let t=Object.values(U).flat(),n=t.findIndex(({element:t})=>t===e);if(t.length<=0||G.size<=0){if(Array.from(G.keys()).forEach(e=>{let{keydownListener:t,keyupListenr:n,capture:r}=G.get(e)||{};t&&n&&(B(e,`keyup`,n,r),B(e,`keydown`,t,r),G.delete(e))}),G.clear(),Object.keys(U).forEach(e=>delete U[e]),la){let{listener:e,capture:t}=la;B(window,`focus`,e,t),B(window,`blur`,e,t),la=null}ua&&typeof document<`u`&&(document.removeEventListener(`fullscreenchange`,ua.fullscreen),document.removeEventListener(`webkitfullscreenchange`,ua.webkit),ua=null),da&&=(B(window,`afterprint`,da),null)}else if(n<0&&e){let{keydownListener:t,keyupListenr:n,capture:r}=G.get(e)||{};t&&n&&(B(e,`keyup`,n,r),B(e,`keydown`,t,r),G.delete(e))}}var Ma={getPressedKeyString:va,setScope:ha,getScope:ga,deleteScope:Sa,getPressedKeyCodes:_a,getAllKeyCodes:ya,isPressed:xa,filter:ba,trigger:Aa,unbind:Ea,keyMap:aa,modifier:V,modifierMap:oa};for(let e in Ma){let t=e;Object.prototype.hasOwnProperty.call(Ma,t)&&(q[t]=Ma[t])}if(typeof window<`u`){let e=window.hotkeys;q.noConflict=t=>(t&&window.hotkeys===q&&(window.hotkeys=e),q),window.hotkeys=q}var Na=2,Pa={NumpadAdd:1,NumpadSubtract:-1},Fa={"+":1,"-":-1};function Ia(e){return e.ctrlKey||e.altKey||e.metaKey||za(e)?0:e.code.startsWith(`Numpad`)?e.shiftKey?0:Pa[e.code]??0:Fa[e.key]??0}function La(e,t){let{tool:n,brush:r}=e,i=(e,n=1)=>Math.max(n,e+t);switch(n.size){case`line-width`:return e.lineWidth=i(e.lineWidth),!0;case`pencil`:return e.pencilSize=i(e.pencilSize),!0;case`brush`:return e.brush={...r,size:i(r.size)},!0;case`eraser`:return e.eraserSize=i(e.eraserSize),!0;case`airbrush`:return e.airbrushSize=i(e.airbrushSize,Na),!0;default:return!1}}function Ra(e){let{tool:t,brush:n}=e;switch(t.size){case`line-width`:return`${e.lineWidth}`;case`pencil`:return`${e.pencilSize}`;case`brush`:return`${n.type} ${n.size}`;case`eraser`:return`${e.eraserSize}`;case`airbrush`:return`${e.airbrushSize}`;default:return``}}function za(e){let[t]=e.composedPath();return[`INPUT`,`TEXTAREA`,`SELECT`].includes(t?.tagName??``)||t?.isContentEditable===!0}function Ba(e){e.magnifierSize!==1&&e.tool.instance instanceof fi&&(e.tool=Oi,e.text.active=!1,L(e))}function J(e){let t=A(e);t.tool.instance?.onFinish?.(t)&&t.history?.commit()}function Va(e){let t=A(e);t.tool.instance?.onCancel?.(t)}var Ha=(()=>{if(typeof self>`u`)return!1;if(`top`in self&&self!==top)try{top.window.document._=0}catch{return!1}return`showOpenFilePicker`in self})(),Ua=Ha?Promise.resolve().then(function(){return Ja}):Promise.resolve().then(function(){return $a});async function Wa(...e){return(await Ua).default(...e)}Ha?Promise.resolve().then(function(){return Za}):Promise.resolve().then(function(){return eo});var Ga=Ha?Promise.resolve().then(function(){return Qa}):Promise.resolve().then(function(){return to});async function Ka(...e){return(await Ga).default(...e)}var qa=async e=>{let t=await e.getFile();return t.handle=e,t},Ja={__proto__:null,default:async(e=[{}])=>{Array.isArray(e)||(e=[e]);let t=[];e.forEach((e,n)=>{t[n]={description:e.description||`Files`,accept:{}},e.mimeTypes?e.mimeTypes.map(r=>{t[n].accept[r]=e.extensions||[]}):t[n].accept[`*/*`]=e.extensions||[]});let n=await window.showOpenFilePicker({id:e[0].id,startIn:e[0].startIn,types:t,multiple:e[0].multiple||!1,excludeAcceptAllOption:e[0].excludeAcceptAllOption||!1}),r=await Promise.all(n.map(qa));return e[0].multiple?r:r[0]}};function Ya(e){function t(e){if(Object(e)!==e)return Promise.reject(TypeError(e+` is not an object.`));var t=e.done;return Promise.resolve(e.value).then(function(e){return{value:e,done:t}})}return Ya=function(e){this.s=e,this.n=e.next},Ya.prototype={s:null,n:null,next:function(){return t(this.n.apply(this.s,arguments))},return:function(e){var n=this.s.return;return n===void 0?Promise.resolve({value:e,done:!0}):t(n.apply(this.s,arguments))},throw:function(e){var n=this.s.return;return n===void 0?Promise.reject(e):t(n.apply(this.s,arguments))}},new Ya(e)}var Xa=async(e,t,n=e.name,r)=>{let i=[],a=[];var o,s=!1,c=!1;try{for(var l,u=function(e){var t,n,r,i=2;for(typeof Symbol<`u`&&(n=Symbol.asyncIterator,r=Symbol.iterator);i--;){if(n&&(t=e[n])!=null)return t.call(e);if(r&&(t=e[r])!=null)return new Ya(t.call(e));n=`@@asyncIterator`,r=`@@iterator`}throw TypeError(`Object is not async iterable`)}(e.values());s=!(l=await u.next()).done;s=!1){let o=l.value,s=`${n}/${o.name}`;o.kind===`file`?a.push(o.getFile().then(t=>(t.directoryHandle=e,t.handle=o,Object.defineProperty(t,"webkitRelativePath",{configurable:!0,enumerable:!0,get:()=>s})))):o.kind!==`directory`||!t||r&&r(o)||i.push(Xa(o,t,s,r))}}catch(e){c=!0,o=e}finally{try{s&&u.return!=null&&await u.return()}finally{if(c)throw o}}return[...(await Promise.all(i)).flat(),...await Promise.all(a)]},Za={__proto__:null,default:async(e={})=>{e.recursive=e.recursive||!1,e.mode=e.mode||`read`;let t=await window.showDirectoryPicker({id:e.id,startIn:e.startIn,mode:e.mode});return(await(await t.values()).next()).done?[t]:Xa(t,e.recursive,void 0,e.skipDirectory)}},Qa={__proto__:null,default:async(e,t=[{}],n=null,r=!1,i=null)=>{Array.isArray(t)||(t=[t]),t[0].fileName=t[0].fileName||`Untitled`;let a=[],o=null;if(e instanceof Blob&&e.type?o=e.type:e.headers&&e.headers.get(`content-type`)&&(o=e.headers.get(`content-type`)),t.forEach((e,t)=>{a[t]={description:e.description||`Files`,accept:{}},e.mimeTypes?(t===0&&o&&e.mimeTypes.push(o),e.mimeTypes.map(n=>{a[t].accept[n]=e.extensions||[]})):o?a[t].accept[o]=e.extensions||[]:a[t].accept[`*/*`]=e.extensions||[]}),n)try{await n.getFile()}catch(e){if(n=null,r)throw e}let s=n||await window.showSaveFilePicker({suggestedName:t[0].fileName,id:t[0].id,startIn:t[0].startIn,types:a,excludeAcceptAllOption:t[0].excludeAcceptAllOption||!1});!n&&i&&i(s);let c=await s.createWritable();return`stream`in e?(await e.stream().pipeTo(c),s):`body`in e?(await e.body.pipeTo(c),s):(await c.write(await e),await c.close(),s)}},$a={__proto__:null,default:async(e=[{}])=>(Array.isArray(e)||(e=[e]),new Promise((t,n)=>{let r=document.createElement(`input`);r.type=`file`;let i=[...e.map(e=>e.mimeTypes||[]),...e.map(e=>e.extensions||[])].join();r.multiple=e[0].multiple||!1,r.accept=i||``,r.style.display=`none`,document.body.append(r),r.addEventListener(`cancel`,()=>{r.remove(),n(new DOMException(`The user aborted a request.`,`AbortError`))}),r.addEventListener(`change`,()=>{r.remove(),t(r.multiple?Array.from(r.files):r.files[0])}),`showPicker`in HTMLInputElement.prototype?r.showPicker():r.click()}))},eo={__proto__:null,default:async(e=[{}])=>(Array.isArray(e)||(e=[e]),e[0].recursive=e[0].recursive||!1,new Promise((t,n)=>{let r=document.createElement(`input`);r.type=`file`,r.webkitdirectory=!0,r.style.display=`none`,document.body.append(r),r.addEventListener(`cancel`,()=>{r.remove(),n(new DOMException(`The user aborted a request.`,`AbortError`))}),r.addEventListener(`change`,()=>{r.remove();let n=Array.from(r.files);e[0].recursive?e[0].recursive&&e[0].skipDirectory&&(n=n.filter(t=>t.webkitRelativePath.split(`/`).slice(1,-1).every(t=>!e[0].skipDirectory({name:t,kind:`directory`})))):n=n.filter(e=>e.webkitRelativePath.split(`/`).length===2),t(n)}),`showPicker`in HTMLInputElement.prototype?r.showPicker():r.click()}))},to={__proto__:null,default:async(e,t={})=>{Array.isArray(t)&&(t=t[0]);let n=document.createElement(`a`),r=e;`body`in e&&(r=await async function(e,t){let n=e.getReader(),r=new ReadableStream({start:e=>async function t(){return n.read().then(({done:n,value:r})=>{if(!n)return e.enqueue(r),t();e.close()})}()}),i=await new Response(r).blob();return n.releaseLock(),new Blob([i],{type:t})}(e.body,e.headers.get(`content-type`))),n.download=t.fileName||`Untitled`,n.href=URL.createObjectURL(await r);let i=()=>{typeof a==`function`&&a()},a=t.legacySetup&&t.legacySetup(i,()=>a(),n);return n.addEventListener(`click`,()=>{setTimeout(()=>URL.revokeObjectURL(n.href),3e4),i()}),n.click(),null}};function no(e){return new Promise((t,n)=>{e.toBlob(e=>{e?t(e):n(`Blob callback returned null!`)})})}var ro=/\.png$/i,io=/\.(apng|avif|bmp|dib|gif|ico|jfif|jpe?g|svg|tiff?|webp)$/i;function ao(e){return ro.test(e)}function oo(e){return ao(e)?e:`${e.replace(io,``)}.png`}function so(e,t,{document:n,element:r}){n.handle=e,n.title=t,j(r)}var co=class{async execute(e){if(!e.canvas)return;J(e);let t=await Ka(await no(e.canvas),{fileName:oo(e.document.title),extensions:[`.png`],description:`PNG files`});t&&so(t,t.name,e)}},lo=class{async execute(e){J(e),e.canvas&&e.document.handle?await Ka(await no(e.canvas),void 0,e.document.handle):await new co().execute(e)}};function uo(e){let{document:t,selection:n}=e;return!t.closing&&(t.dirty||!!n?.pixels)}async function fo(e){if(!uo(e))return;let t=await D(`Save changes to ${e.document.title}?`,`warning`,`Paint`,`yes-no-cancel`);if(t!==`yes`&&t!==`no`)throw Error(`User cancelled operation.`);t===`yes`&&await new lo().execute(e)}var po=16384,mo=67108864;function Y(e,t){return Number.isInteger(e)&&Number.isInteger(t)&&e>0&&t>0&&e<=16384&&t<=16384&&e*t<=67108864}async function ho(){await D(`There is not enough memory or resources to complete operation.
Close some programs, and then try again.`,`error`,`Paint`)}function go(e){return`createImageBitmap`in self?createImageBitmap(e):new Promise(t=>{let n=new Image;n.onload=()=>{URL.revokeObjectURL(n.src),t(n)},n.src=URL.createObjectURL(e)})}var _o=[137,80,78,71,13,10,26,10],vo=[73,72,68,82];function yo(e){if(e.length<24||!bo(e,0,_o)||!bo(e,12,vo))return;let t=new DataView(e.buffer,e.byteOffset,e.length),n=t.getUint32(16),r=t.getUint32(20);return n>0&&r>0?{width:n,height:r}:void 0}function bo(e,t,n){return n.every((n,r)=>e[t+r]===n)}async function xo(e,{canvas:t,previewCanvas:n,context:r},i){let a=await e.slice(0,24).arrayBuffer(),o=yo(new Uint8Array(a));o&&!Y(o.width,o.height)&&await So();let s=await go(e);Y(s.width,s.height)||(`close`in s&&s.close(),await So()),t&&n&&r&&(i?.(),t.width=n.width=s.width,t.height=n.height=s.height,r.fillStyle=`white`,r.fillRect(0,0,s.width,s.height),r.drawImage(s,0,0))}async function So(){throw await ho(),Error(`The image exceeds the supported bitmap size.`)}async function Co(e,t,n){J(n);try{await fo(n)}catch{return}let r=t?await t.getFile():e;await xo(r,n,()=>Va(n)),n.history?.clear(),n.history?.commit(),n.document.dirty=!1,yi(A(n)),so(ao(r.name)?t:void 0,r.name,n)}function wo(e){`launchQueue`in window&&window.launchQueue.setConsumer(async t=>{let[n]=t.files;n&&await Co(await n.getFile(),n,e)})}function To({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}var Eo=class{constructor(e){this.drawingContext=e,this.stack=[],this.stackPointer=-1}clear(){this.stack.length=0,this.stackPointer=-1}commit(){this.push(this.readEntry()),this.updateElement()}commitIfChanged(){let e=this.readEntry();e&&this.isCurrentEntry(e)||this.push(e),this.updateElement()}undo(){if(!this.canUndo())throw Error(`No actions to undo.`);this.stackPointer--,this.restoreEntry()}redo(){if(!this.canRedo())throw Error(`No actions to redo.`);this.stackPointer++,this.restoreEntry()}revert(){this.stackPointer>=0&&this.restoreEntry()}readEntry(){let{canvas:e,context:t}=this.drawingContext,n=e?.width??0,r=e?.height??0,i=t?.getImageData(0,0,n,r);return r&&n&&i?{height:r,width:n,imageData:i}:void 0}push(e){if(this.drawingContext.document.dirty=!0,this.stack.splice(this.stackPointer+1),this.stack.length===4&&this.stack.shift(),e){let t=this.stack.push(e);this.stackPointer=t-1}}isCurrentEntry({height:e,width:t,imageData:n}){if(this.stackPointer<0)return!1;let r=this.stack[this.stackPointer];if(r.height!==e||r.width!==t)return!1;let i=To(n),a=To(r.imageData);for(let e=0;e<i.length;e++)if(i[e]!==a[e])return!1;return!0}restoreEntry(){let{height:e,width:t,imageData:n}=this.stack[this.stackPointer],{canvas:r,previewCanvas:i,context:a}=this.drawingContext;r&&i&&a&&(r.height=i.height=e,r.width=i.width=t,a.putImageData(n,0,0)),this.updateElement()}updateElement(){j(this.drawingContext.element)}canUndo(){return this.stackPointer>0}canRedo(){return this.stackPointer>=0&&this.stackPointer<this.stack.length-1}};function Do(e){return e=e.replace(/(Ctrl\+(\S+))/g,`$1,⌘+$2`),e=e.replace(/Shft/g,`shift`),e=e.replace(/PgUp/g,`pageup`),e=e.replace(/PgDn/g,`pagedown`),e}function Oo(e){e.addEventListener(`dragover`,e=>{e.preventDefault()}),e.addEventListener(`drop`,async t=>{t.preventDefault();let{drawingContext:n}=e,r=[...t.dataTransfer?.items??[]].filter(({kind:e})=>e===`file`);for(let e of r){let t=await e.getAsFileSystemHandle();if(t&&ko(t)){await Co(await t.getFile(),t,n);return}}})}function ko(e){return e.kind===`file`}var Ao=8192;function jo(e){return Ia(e)}function Mo(e,t){let n=e=>t>0?e*2:Math.ceil(e/2),r=n(e.width),i=n(e.height);return{x:e.x+Math.trunc((e.width-r)/2),y:e.y+Math.trunc((e.height-i)/2),width:r,height:i}}function No(e,t){let{selection:n,tool:r}=e;if(!n)return!1;let i=Mo(n,t);return Math.max(i.width,i.height)>Ao?!0:pi(e)&&!r.instance?.onScaleWhileHeld?.()?!1:(hr(e,!0),(i.width!==n.width||i.height!==n.height)&&gr(e,i),!0)}var Po=class{canExecute({selection:e}){return!!e}execute(e){e.selection&&e.context&&(Sr(e),e.history?.commit())}};async function Fo(e,{x:t,y:n,width:r,height:i,pixels:a,mask:o},s){let c=a??e.getImageData(t,n,r,i),l=document.createElement(`canvas`);l.width=r,l.height=i;let u=l.getContext(`2d`),d=u?.createImageData(r,i);if(u&&d){if(d.data.set(c.data),o&&!a){let{r:e,g:t,b:n}=I(s);o.forEach((r,i)=>{r||d.data.set([e,t,n,255],4*i)})}u.putImageData(d,0,0)}return no(l)}var Io=class{canExecute({selection:e}){return`write`in navigator.clipboard&&!!e}async execute({colors:e,context:t,selection:n}){t&&n&&await navigator.clipboard.write([new ClipboardItem({"image/png":Fo(t,n,e.secondary)})])}},Lo=class{canExecute({selection:e}){return!!e}async execute({colors:e,context:t,selection:n}){t&&n&&await Ka(await Fo(t,n,e.secondary))}},Ro=class{constructor(){this.copy=new Io,this.clearSelection=new Po}canExecute(e){return this.copy.canExecute(e)&&this.clearSelection.canExecute(e)}async execute(e){await this.copy.execute(e),this.clearSelection.execute(e)}};function zo(e){zi(e.tool)&&(e.previousEditingTool=e.tool),e.text.active=!1,L(e),e.tool!==Ci&&e.element?.forgetTool?.(),e.tool=Ci}function Bo(e,{canvas:t}){let n=t?.ownerDocument.createElement(`canvas`);if(!n)return;let{width:r,height:i}=e;n.width=r,n.height=i;let a=n.getContext(`2d`);if(a)return a.fillStyle=`white`,a.fillRect(0,0,r,i),a.drawImage(e,0,0),a.getImageData(0,0,r,i)}function Vo({canvas:e,context:t,colors:n,history:r},i=!0){e&&t&&r&&(t.fillStyle=n.secondary,t.fillRect(0,0,e.width,e.height),i&&r.commit())}function Ho(e,t,n){let{canvas:r,previewCanvas:i,context:a}=e;if(!r||!i||!a)return;let o=a.getImageData(0,0,r.width,r.height);r.width=i.width=t,r.height=i.height=n,Vo(e,!1),a.putImageData(o,0,0)}async function Uo(e,t){let{canvas:n,context:r,previewCanvas:i}=t;if(!n||!r||!i)return;if(J(t),!Y(e.width,e.height)){await ho();return}let a=Bo(e,t);if(!a)return;let o;if(e.width>n.width||e.height>n.height){let t=await D(`The image in the clipboard is larger than the bitmap.
Would you like the bitmap enlarged?`,`question`,`Paint`,`yes-no-cancel`);if(t!==`yes`&&t!==`no`)return;if(t===`yes`&&(o={width:Math.max(e.width,n.width),height:Math.max(e.height,n.height)},!Y(o.width,o.height))){await ho();return}}let s=A(t);s.element?.endText?.(),o&&(Ho(s,o.width,o.height),s.history?.commit()),zo(s),s.selection={...li(s),width:e.width,height:e.height,pixels:a},j(s.element)}var Wo=class{canExecute(){return!!navigator.clipboard?.read}async execute(e){let t=await navigator.clipboard.read();for(let n of t)for(let t of n.types.filter(e=>/^image\//.test(e)))try{await Uo(await go(await n.getType(t)),e);return}catch(e){console.error(`Clipboard API paste error`,e)}}},Go=class{async execute(e){await Uo(await go(await Wa()),e)}},Ko=class{canExecute(e){return e?.history?.canRedo()??!1}execute(e){e&&(J(e),e.history?.canRedo()&&e.history.redo())}},qo=class{execute(e){if(!e.canvas)return;J(e),zo(e);let{width:t,height:n}=e.canvas;e.selection={x:0,y:0,width:t,height:n},j(e.element)}},Jo=class{canExecute(e){return(e?.tool.instance?.isDrawing?.(e)??!1)||(e?.history?.canUndo()??!1)}execute(e){e?.tool.instance?.onCancel?.(e)||e?.history?.undo()}},Yo={caption:`Cut`,mnemonic:`t`,shortcut:`Ctrl+X`,helpText:`Cuts the selection and puts it on the Clipboard.`,instance:new Ro},Xo={caption:`Copy`,mnemonic:`C`,shortcut:`Ctrl+C`,helpText:`Copies the selection and puts it on the Clipboard.`,instance:new Io},Zo={caption:`Paste`,mnemonic:`P`,shortcut:`Ctrl+V`,helpText:`Inserts the contents of the Clipboard.`,instance:new Wo},Qo={caption:`Clear Selection`,mnemonic:`l`,shortcut:`Del`,helpText:`Deletes the selection.`,instance:new Po},$o={caption:`Select All`,mnemonic:`A`,shortcut:`Ctrl+L`,helpText:`Selects everything.`,instance:new qo},es={caption:`Copy To…`,mnemonic:`o`,helpText:`Copies the selection to a file.`,instance:new Lo},ts={caption:`Paste From…`,mnemonic:`F`,helpText:`Pastes a file into the selection.`,instance:new Go},ns={caption:`Edit`,mnemonic:`E`,helpText:``,entries:[{caption:`Undo`,mnemonic:`U`,shortcut:`Ctrl+Z`,helpText:`Undoes the last action.`,instance:new Jo},{caption:`Repeat`,mnemonic:`R`,shortcut:`F4`,helpText:`Redoes the previously undone action.`,instance:new Ko},{separator:!0},Yo,Xo,Zo,Qo,$o,{separator:!0},es,ts]},rs=class{async execute(e){try{e.selection?.pixels&&J(e),e.element?.endText?.(),await fo(e),e.document.closing=!0,window.close(),e.document.closing=window.closed}catch{}}},is=`paint.canvasSize`;function as(e,t=cs()){try{let e=JSON.parse(t?.getItem(`paint.canvasSize`)??``);if(ls(e)&&Y(e.width,e.height))return{width:e.width,height:e.height}}catch{}return e}function os(e=cs()){let{width:t,height:n}=globalThis.screen;return as({width:t,height:n},e)}function ss({width:e,height:t},n=cs()){try{n?.setItem(is,JSON.stringify({width:e,height:t}))}catch{}}function cs(){try{return globalThis.localStorage??null}catch{return null}}function ls(e){return typeof e==`object`&&!!e&&`width`in e&&`height`in e&&typeof e.width==`number`&&typeof e.height==`number`}var us=class{canExecute({selection:e}){return!e}execute(e){J(e),Vo(e)}},ds=class{async execute(e){try{J(e),await fo(e),Va(e);let t=A(e);t.palette=[...Vi],t.colors={...Bi},yi(t);let{width:n,height:r}=os();Ho(t,n,r),t.history?.clear(),new us().execute(t),t.document.dirty=!1,so(void 0,`untitled`,t)}catch{}}},fs=class{async execute(e){J(e);let t=await Wa({extensions:[`.png`],description:`PNG Files`});await Co(t,t.handle,e)}},ps=class{execute(e){J(e),window.print()}},ms=class{constructor(){this.fakePng=this.getFileFromPngBlob(new Blob,`fake.png`)}canExecute(){return!!navigator.canShare&&navigator.canShare({files:[this.fakePng]})}async execute(e){let{canvas:t,document:n}=e;if(t){let e=await no(t);await navigator.share({files:[this.getFileFromPngBlob(e,`${n.title}.png`)],title:n.title})}}getFileFromPngBlob(e,t){return new File([e],t,{type:`image/png`})}},hs={caption:`File`,mnemonic:`F`,helpText:``,entries:[{caption:`New`,mnemonic:`N`,shortcut:`Ctrl+N`,helpText:`Creates a new document.`,instance:new ds},{caption:`Open…`,mnemonic:`O`,shortcut:`Ctrl+O`,helpText:`Opens an existing document.`,instance:new fs},{caption:`Save`,mnemonic:`S`,shortcut:`Ctrl+S`,helpText:`Saves the active document.`,instance:new lo},{caption:`Save As…`,mnemonic:`A`,helpText:`Saves the active document with a new name.`,instance:new co},{separator:!0},{caption:`Print Preview`,mnemonic:`v`,helpText:`Displays full pages.`,instance:new ps},{caption:`Page Setup…`,mnemonic:`t`,helpText:`Changes the page layout.`,instance:new ps},{caption:`Print…`,mnemonic:`P`,shortcut:`Ctrl+P`,helpText:`Prints the active document and sets printing options.`,instance:new ps},{separator:!0},{caption:`Send…`,mnemonic:`e`,helpText:`Sends a picture by using mail or fax.`,instance:new ms},{separator:!0},{caption:`Set As Wallpaper (Tiled)`,mnemonic:`W`,helpText:`Tiles this bitmap as the desktop wallpaper.`,instance:null},{caption:`Set As Wallpaper (Centered)`,mnemonic:`l`,helpText:`Centers this bitmap as the desktop wallpaper.`,instance:null},{separator:!0},{caption:`Recent File`,instance:null,helpText:`Opens this document.`},{separator:!0},{caption:`Exit`,mnemonic:`x`,shortcut:`Alt+F4`,helpText:`Quits Paint.`,instance:new rs}]},gs={caption:`Help`,mnemonic:`H`,helpText:``,entries:[{caption:`Help Topics`,mnemonic:`H`,helpText:`Displays Help for the current task or command.`},{separator:!0},{caption:`About Paint`,mnemonic:`A`,helpText:`Displays program information, version number, and copyright.`,instance:new class{execute(){Xe(`paint-dialog-about`)}}}]},_s=class{async execute(e){J(e);let{previewCanvas:t,context:n}=e;if(!t||!n)return;let{canvas:r}=n,i=await Xe(`paint-dialog-attributes`,{width:r.width.toString(),height:r.height.toString(),unit:`pels`,color:`colors`});if(!i)return;let a=parseInt(i.width,10),o=parseInt(i.height,10);!this.isValidValue(a)||!this.isValidValue(o)?await D(`Bitmaps must be greater than one pixel on a side.`,`warning`,`Paint`):Y(a,o)?(a!==r.width||o!==r.height)&&(Ho(e,a,o),e.history?.commit(),ss({width:a,height:o})):await ho()}isValidValue(e){return isFinite(e)&&e>0}},vs=class{execute(e){let{selection:t}=e;if(t||J(e),t?.pixels){let{data:n}=t.pixels;for(let e=0;e<n.length;e++)e%4!=3&&(n[e]=255-n[e]);j(e.element);return}let{canvas:n,context:r,history:i}=e;if(r&&n){let e=r.globalCompositeOperation;r.globalCompositeOperation=`difference`,r.fillStyle=`white`,t?r.fillRect(t.x,t.y,t.width,t.height):r.fillRect(0,0,n.width,n.height),r.globalCompositeOperation=e,i?.commit()}}},ys=class e{async execute(t){J(t);let{context:n,canvas:r,previewCanvas:i,history:a}=t,o=await Xe(`paint-dialog-flip-and-rotate`);o&&r&&n&&i&&a&&e.flipOrRotate(o,r,i,n,a)}static flipOrRotate(t,n,r,i,a){let o=e.cloneCanvas(n);t.action===`flip`?e.flip(t.param,n,i):t.action===`rotate`&&e.rotate(t.param,n,r,i),i.drawImage(o,0,0),i.setTransform(1,0,0,1,0,0),a.commit()}static cloneCanvas(e){let t=document.createElement(`canvas`);return t.width=e.width,t.height=e.height,t.getContext(`2d`)?.drawImage(e,0,0),t}static flip(e,t,n){e===`horizontal`?(n.translate(t.width,0),n.scale(-1,1)):e===`vertical`&&(n.translate(0,t.height),n.scale(1,-1))}static rotate(t,n,r,i){t===90?(e.rotateCanvas(n,r),i.translate(n.width,0),i.rotate(e.getRadianAngle(90))):t===180?(i.translate(n.width,n.height),i.rotate(e.getRadianAngle(180))):t===270&&(e.rotateCanvas(n,r),i.translate(0,n.height),i.rotate(e.getRadianAngle(270)))}static rotateCanvas(e,t){let{height:n,width:r}=e;e.height=t.height=r,e.width=t.width=n}static getRadianAngle(e){return e*Math.PI/180}};function bs(e,t){return e+Math.trunc(e*(t-100)/100)}function xs(e,t){return Math.round(e*ks(t))}function Ss(e,t,n){let r=n?e-1:e+1;return Array.from({length:e},(e,n)=>Math.round((r-n)*ks(t)))}function Cs(e,t,n,r,i){let{width:a,height:o}=Ts(t,n,r),s=e.createImageData(a,o),c=Os(s),{r:l,g:u,b:d}=i;return c.fill(new Uint32Array(new Uint8Array([l,u,d,255]).buffer)[0]),Es(Os(t),t.width,c,a,n,r),s}function ws(e,t,n,r){let{width:i,height:a}=Ts(t,n,r),o=new Uint8Array(i*a);for(let n=0;n<t.height;n++){let r=n*t.width;o.set(e.subarray(r,r+t.width),n*i)}return o}function Ts({width:e,height:t},n,r){let i=xs(n?t:e,r);return n?{width:e+i,height:t}:{width:e,height:t+i}}function Es(e,t,n,r,i,a){let o=e.length/t,s=n.length/r,c=Ss(i?o:t,a,i);for(let a=0;a<o;a++)for(let o=0;o<t;o++){let l=i?o+c[a]:o,u=i?a:a+c[o];u<s&&(n[u*r+l]=e[a*t+o])}}function Ds(e,t,n){return{x:e.x+Math.trunc((e.width-t)/2),y:e.y+Math.trunc((e.height-n)/2),width:t,height:n}}function Os({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}function ks(e){return Math.tan(e*Math.PI/180)}var As=class e{async execute(t){t.selection||(t.element?.endText?.(),J(t));let n=await Xe(`paint-dialog-stretch-skew`);if(!n)return;let r=A(t);r.selection?await e.changeSelection(r,n):await e.changePicture(r,n),j(r.element)}static async changeSelection(t,n){let{colors:r,context:i,selection:a}=t;if(!a||!i)return;let o=n.stretchHorizontal?bs(a.width,n.percent):a.width,s=n.stretchHorizontal?a.height:bs(a.height,n.percent);if(o!==a.width||s!==a.height){if(!await e.fits(o,s))return;gr(t,{...a,width:o,height:s})}let{skewHorizontal:c,degrees:l}=n,u=xs(c?a.height:a.width,l);l>0&&await e.fits(a.width+(c?u:0),a.height+(c?0:u))&&(hr(t,!1),a.pixels&&(a.mask&&=ws(a.mask,a,c,l),a.pixels=Cs(i,a.pixels,c,l,I(r.secondary)),a.leftOutWhite=void 0,Object.assign(a,Ds(a,a.pixels.width,a.pixels.height))))}static async changePicture(t,n){let{canvas:r,colors:i,context:a}=t;if(!r||!a)return;let o=n.stretchHorizontal?bs(r.width,n.percent):r.width,s=n.stretchHorizontal?r.height:bs(r.height,n.percent);if(o!==r.width||s!==r.height){if(!await e.replacePicture(t,o,s,e=>fr(a,e,o,s)))return;ss({width:o,height:s})}if(n.degrees>0){let{skewHorizontal:o,degrees:s}=n,{r:c,g:l,b:u}=I(i.secondary),d=xs(o?r.height:r.width,s);await e.replacePicture(t,r.width+(o?d:0),r.height+(o?0:d),e=>Cs(a,e,o,s,{r:c,g:l,b:u}))}}static async fits(e,t){return Y(e,t)?!0:(await ho(),!1)}static async replacePicture(t,n,r,i){let{canvas:a,context:o,history:s}=t;if(!a||!o||!await e.fits(n,r))return!1;let c=i(o.getImageData(0,0,a.width,a.height));return Ho(t,c.width,c.height),o.putImageData(c,0,0),s?.commit(),!0}},js={caption:`Flip/Rotate…`,mnemonic:`F`,helpText:`Flips or rotates the picture or a selection.`,instance:new ys},Ms={caption:`Stretch/Skew…`,mnemonic:`S`,shortcut:`Ctrl+W`,helpText:`Stretches or skews the picture or a selection.`,instance:new As},Ns={caption:`Invert Colors`,mnemonic:`I`,shortcut:`Ctrl+I`,helpText:`Inverts the colors of the picture or a selection.`,instance:new vs},Ps={caption:`Image`,mnemonic:`I`,helpText:``,entries:[js,Ms,Ns,{caption:`Attributes…`,mnemonic:`A`,shortcut:`Ctrl+E`,helpText:`Changes the attributes of the picture.`,instance:new _s},{caption:`Clear Image`,mnemonic:`C`,shortcut:`Ctrl+Shft+N`,helpText:`Clears the picture or selection.`,instance:new us}]},Fs=class{async execute({palette:e}){let t=e.length,n=4+t*4,r=24+t*4,i=new ArrayBuffer(r),a=new Uint8Array(i),o=new DataView(i),s=new TextEncoder;a.set(s.encode(`RIFF`)),o.setUint32(4,r-8,!0),a.set(s.encode(`PAL `),8),a.set(s.encode(`data`),12),o.setUint32(16,n,!0),o.setUint16(20,768,!0),o.setUint16(22,t,!0);let c=document.createElement(`canvas`).getContext(`2d`);for(let n=0;n<t;n++){c.fillStyle=e[n],c.fillRect(0,0,1,1);let[t,r,i]=c.getImageData(0,0,1,1).data,a=24+n*4;o.setUint8(a,t),o.setUint8(a+1,r),o.setUint8(a+2,i),o.setUint8(a+3,0)}await Ka(new Blob([i],{type:`application/octet-stream`}),{fileName:`untitled.pal`,extensions:[`.pal`],description:`Palette`})}},Is=class{async execute(e){try{let t=await Wa({extensions:[`.pal`],description:`Palette`});await this.updateContextFromFile(t,e)}catch{}}async updateContextFromFile(e,t){try{let n=await e.arrayBuffer();this.readPalette(n).forEach((e,n)=>t.palette[n]=e),j(t.element)}catch{await D(`${e.name}\nPaint cannot open this file.\nThis file is not in the correct format.`,`warning`,`Paint`)}}readPalette(e){let t=new DataView(e),n=new TextDecoder;if(n.decode(e.slice(0,4))!==`RIFF`)throw Error(`Non-RIFF palettes are not supported.`);if(n.decode(e.slice(8,12))!==`PAL `)throw Error(`Only PAL form types are supported.`);if(n.decode(e.slice(12,16))!==`data`)throw Error(`Expected a data chunk.`);let r=[],i=t.getUint16(22,!0);for(let e=0;e<i;e++){let n=24+e*4,i=t.getUint8(n),a=t.getUint8(n+1),o=t.getUint8(n+2);r.push(`rgb(${i} ${a} ${o})`)}return r.slice(0,26)}},Ls=class{isChecked({drawOpaque:e}){return e}execute(e){e.drawOpaque=!e.drawOpaque,j(e.element)}},Rs={caption:`Options`,mnemonic:`O`,helpText:``,entries:[{caption:`Edit Colors…`,mnemonic:`E`,helpText:`Creates a new color.`,instance:new class{execute(e){e.element?.dispatchEvent(new CustomEvent(`edit-color`))}}},{caption:`Get Colors…`,mnemonic:`G`,helpText:`Uses a previously saved palette of colors.`,instance:new Is},{caption:`Save Colors…`,mnemonic:`S`,helpText:`Saves the current palette of colors to a file.`,instance:new Fs},{caption:`Draw Opaque`,mnemonic:`D`,helpText:`Makes the current selection either opaque or transparent.`,instance:new Ls}]},zs=class{async execute(e){let t=await Xe(`paint-dialog-custom-zoom`,{currentMagnifierSize:e.magnifierSize});t?.magnifierSize&&(_i(e,t.magnifierSize),j(e.element))}},Bs=class{canExecute(e){return e.magnifierSize!==4}execute(e){_i(e,4),j(e.element)}},Vs=class{canExecute(e){return e.magnifierSize!==1}execute(e){_i(e,1),j(e.element)}},Hs=class{isChecked(e){return e.text.showToolbar??!1}canExecute(e){return e.text.active}execute(e){e.text.showToolbar=!e.text.showToolbar,L(e),j(e.element)}},Us=class{async execute(e){let{canvas:t,selection:n}=e;if(!t)return;if(!n?.pixels){await t.requestFullscreen();return}let{view:r,discard:i}=this.createView(e,t);try{await r.requestFullscreen()}catch(e){throw i(),e}}createView(e,t){let{ownerDocument:n}=t,r=n.createElement(`canvas`);r.width=t.width,r.height=t.height,r.style.imageRendering=`pixelated`;let i=r.getContext(`2d`);i?.drawImage(t,0,0),vr({...e,context:i});let a=!1,o=()=>{n.exitFullscreen().catch(()=>{})},s=e=>{e.repeat||(a=!0,o())},c=()=>{n.removeEventListener(`keydown`,s,!0),n.removeEventListener(`pointerdown`,s,!0),r.remove()};return n.addEventListener(`keydown`,s,!0),n.addEventListener(`pointerdown`,s,!0),r.addEventListener(`fullscreenchange`,()=>{n.fullscreenElement===r?a&&o():c()}),n.body.append(r),{view:r,discard:c}}},Ws=class{isChecked({view:{statusBar:e}}){return e}execute(e){e.view.statusBar=!e.view.statusBar,j(e.element)}},Gs=class{isChecked({view:{toolBox:e}}){return e}execute(e){e.view.toolBox=!e.view.toolBox,j(e.element)}},Ks=class{isChecked({view:{colorBox:e}}){return e}execute(e){e.view.colorBox=!e.view.colorBox,j(e.element)}},qs=class{canExecute(e){return e.magnifierSize>=4}isChecked(e){return this.canExecute(e)&&e.showGrid==1}execute(e){e.showGrid=!e.showGrid,j(e.element)}},Js=[hs,ns,{caption:`View`,mnemonic:`V`,helpText:``,entries:[{caption:`Tool Box`,shortcut:`Ctrl+T`,mnemonic:`T`,helpText:`Shows or hides the tool box.`,instance:new Gs},{caption:`Color Box`,shortcut:`Ctrl+A`,mnemonic:`C`,helpText:`Shows or hides the color box.`,instance:new Ks},{caption:`Status Bar`,mnemonic:`S`,helpText:`Shows or hides the status bar.`,instance:new Ws},{separator:!0},{caption:`Zoom`,mnemonic:`Z`,helpText:``,entries:[{caption:`Normal Size`,mnemonic:`N`,shortcut:`Ctrl+PgUp`,helpText:`Zooms the picture to 100%.`,instance:new Vs},{caption:`Large Size`,mnemonic:`L`,shortcut:`Ctrl+PgDn`,helpText:`Zooms the picture to 400%.`,instance:new Bs},{caption:`Custom…`,mnemonic:`u`,helpText:`Zooms the picture.`,instance:new zs},{separator:!0},{caption:`Show Grid`,mnemonic:`G`,shortcut:`Ctrl+G`,helpText:`Shows or hides the grid.`,instance:new qs},{caption:`Show Thumbnail`,mnemonic:`h`,helpText:`Shows or hides the thumbnail view of the picture.`}]},{caption:`View Bitmap`,mnemonic:`V`,shortcut:`Ctrl+F`,helpText:`Displays the entire picture.`,instance:new Us},{caption:`Text Toolbar`,mnemonic:`e`,helpText:`Shows or hides the text toolbar.`,instance:new Hs}]},Ps,Rs,gs],Ys=[Yo,Xo,Zo,Qo,$o,{separator:!0},es,ts,{separator:!0},{...js,mnemonic:`R`},Ms,Ns],Xs={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Zs=e=>(...t)=>({_$litDirective$:e,values:t}),Qs=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}},{I:$s}=ze,ec={},tc=(e,t=ec)=>e._$AH=t,nc=Zs(class extends Qs{constructor(){super(...arguments),this.key=v}render(e,t){return this.key=e,t}update(e,[t,n]){return t!==this.key&&(tc(e),this.key=t),n}});function rc(e,t){for(;e.length>0;)e.removeProperty(e.item(0));for(let[n,r]of Object.entries(t))r!==void 0&&e.setProperty(n,r)}var X=Zs(class extends Qs{constructor(e){if(super(e),e.type!==Xs.ATTRIBUTE||e.name!==`style`||(e.strings?.length??0)>2)throw Error(`inlineStyle must be the only expression of a style attribute.`)}render(e){return Object.entries(e).filter(([,e])=>e!==void 0).map(([e,t])=>`${e}: ${t};`).join(` `)}update(e,[t]){let n=this.render(t);if(n!==this.previousCssText){this.previousCssText=n;let{style:r}=e.element;rc(r,t)}return _}}),Z=class extends x{static get styles(){return o`
      :host {
        display: contents;
      }
    `}constructor(){super(),this.entries=[],this.drawingContext=R,this.previousFocus=null,this.keyDownListener=e=>this.onKeyDown(e),this.pointerDownListener=e=>this.onPointerDown(e),this.resizeListener=()=>this.close(),this.addEventListener(`action-executed`,()=>this.close()),this.addEventListener(`contextmenu`,e=>e.preventDefault())}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this.keyDownListener,!0),window.addEventListener(`pointerdown`,this.pointerDownListener,!0),window.addEventListener(`resize`,this.resizeListener)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this.keyDownListener,!0),window.removeEventListener(`pointerdown`,this.pointerDownListener,!0),window.removeEventListener(`resize`,this.resizeListener)}willUpdate(e){e.has(`position`)&&(this.place=this.position)}render(){let e=this.place;if(!e)return g``;let t=g`<paint-menu
      hideShortcuts
      .label="${this.label}"
      .entries="${this.entries}"
      .drawingContext="${this.drawingContext}"
      style="${X({position:`fixed`,left:`${e.x}px`,top:`${e.y}px`})}"
    ></paint-menu>`;return g`${nc(this.position,t)}`}updated(e){this.keepOnScreen(),e.has(`position`)&&this.position&&this.takeFocus()}async takeFocus(){let{menu:e}=this;await e?.updateComplete,e?.isConnected&&(this.previousFocus=Yi(),e.takeFocus())}restoreFocus(){let e=this.previousFocus;this.previousFocus=null,this.menu?.matches(`:focus-within`)&&e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}async keepOnScreen(){let{menu:e}=this;await e?.updateComplete;let{position:t,place:n}=this;if(!e?.isConnected||!t||!n)return;let{width:r,height:i}=e.getBoundingClientRect(),a=Br(t,{width:r,height:i},{width:window.innerWidth,height:window.innerHeight});(a.x!==n.x||a.y!==n.y)&&(this.place=a)}onKeyDown(e){this.position&&this.menu&&(e.preventDefault(),e.stopImmediatePropagation(),this.menu.handleKey(e)&&this.close())}onPointerDown(e){this.position&&this.menu&&!e.composedPath().includes(this.menu)&&this.close()}close(){this.position&&(this.restoreFocus(),this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`close-context-menu`,{bubbles:!0,composed:!0})))}};E([C({attribute:!1})],Z.prototype,`entries`,void 0),E([C({attribute:!1})],Z.prototype,`drawingContext`,void 0),E([C()],Z.prototype,`label`,void 0),E([C({attribute:!1})],Z.prototype,`position`,void 0),E([w()],Z.prototype,`place`,void 0),E([T(`paint-menu`)],Z.prototype,`menu`,void 0),Z=E([S(`paint-context-menu`)],Z);var ic=`For Help, click Help Topics on the Help Menu.`,ac=class extends x{static get styles(){return o`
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
    `}constructor(){super(),this.areaText=``,this.coordinateText=``,this.helpText=ic,this.drawingContext=R,this.previousTitle=``,this.areaText=``,this.coordinateText=``,this.helpText=ic,this.drawingContext=R,this.drawingContext.history=new Eo(this.drawingContext),this.addEventListener(`set-help-text`,(e=>{this.helpText=e.detail??ic})),this.addEventListener(`coordinate`,(e=>{this.coordinateText=e.detail?`${e.detail.x},${e.detail.y}`:``})),this.addEventListener(`area`,(e=>{this.areaText=e.detail?`${e.detail.width}x${e.detail.height}`:``})),this.addEventListener(`drawing-context-changed`,(e=>{let t=e.detail;Ba(t),this.drawingContext=t})),this.addEventListener(`invoke-action`,(e=>{e.detail(this.drawingContext)})),this.addEventListener(`open-context-menu`,(e=>{let t=this.shadowRoot?.querySelector(`paint-menu-bar`);t&&(t.activeMenu=null),this.selectionMenuPosition=e.detail})),this.addEventListener(`close-context-menu`,()=>{this.selectionMenuPosition=void 0}),this.addEventListener(`canvas-ready`,()=>wo(this.drawingContext)),this.beforeUnloadListener=this.onBeforeUnload.bind(this),window.addEventListener(`beforeunload`,this.beforeUnloadListener),this.keyDownListener=this.onKeyDown.bind(this),window.addEventListener(`keydown`,this.keyDownListener),Oo(this),this.registerHotkeys(Js)}registerHotkeys(e){e.filter(e=>!(`separator`in e&&e.separator)).forEach(e=>{`entries`in e&&Array.isArray(e.entries)&&this.registerHotkeys(e.entries),`shortcut`in e&&typeof e.shortcut==`string`&&q(Do(e.shortcut),()=>(!Ye()&&!pi(this.drawingContext)&&this.canActionExecute(e,this.drawingContext)&&this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e.instance?.execute.bind(e.instance),bubbles:!0,composed:!0})),!1))})}canActionExecute(e,t){return e.instance?!e.instance.canExecute||e.instance.canExecute(t):!1}render(){return this.dispatchTitleChangeEvent(),g`
      <paint-menu-bar
        .entries="${Js}"
        .drawingContext="${this.drawingContext}"
      ></paint-menu-bar>
      <div>
        ${this.drawingContext.view.toolBox?g` <paint-tool-bar>
              <paint-ruler></paint-ruler>
              <paint-tool-box
                .drawingContext="${this.drawingContext}"
              ></paint-tool-box>
              <paint-ruler></paint-ruler>
            </paint-tool-bar>`:``}
        <paint-canvas .drawingContext="${this.drawingContext}"></paint-canvas>
      </div>
      ${this.drawingContext.view.colorBox?g` <paint-tool-bar class="color-box">
            <paint-color-box .drawingContext="${this.drawingContext}">
            </paint-color-box>
            <paint-ruler></paint-ruler>
          </paint-tool-bar>`:``}
      ${this.drawingContext.view.statusBar?g` <paint-status-bar
            helpText="${this.helpText}"
            coordinateText="${this.coordinateText}"
            areaText="${this.areaText}"
          ></paint-status-bar>`:``}
      ${this.drawingContext.view.textToolbar?g` <paint-dialog-text-toolbar
            .drawingContext="${this.drawingContext}"
          ></paint-dialog-text-toolbar>`:``}
      <paint-context-menu
        label="Selection"
        .entries="${Ys}"
        .drawingContext="${this.drawingContext}"
        .position="${this.selectionMenuPosition}"
      ></paint-context-menu>
    `}dispatchTitleChangeEvent(){this.previousTitle!==this.drawingContext.document.title&&(this.previousTitle=this.drawingContext.document.title,this.dispatchEvent(new CustomEvent(`titlechange`,{detail:{title:this.drawingContext.document.title},composed:!0,bubbles:!0})))}onBeforeUnload(e){uo(this.drawingContext)&&(e.preventDefault(),e.returnValue=``)}onKeyDown(e){if(Ye())return;let t=jo(e);if(t!==0&&No(this.drawingContext,t)){e.preventDefault(),j(this);return}let n=Ia(e);n!==0&&La(this.drawingContext,n)&&(e.preventDefault(),this.drawingContext.shiftKey=e.shiftKey,j(this))}disconnectedCallback(){super.disconnectedCallback(),this.beforeUnloadListener&&window.removeEventListener(`beforeunload`,this.beforeUnloadListener),this.keyDownListener&&window.removeEventListener(`keydown`,this.keyDownListener)}};E([w()],ac.prototype,`areaText`,void 0),E([w()],ac.prototype,`coordinateText`,void 0),E([w()],ac.prototype,`helpText`,void 0),E([w()],ac.prototype,`drawingContext`,void 0),E([w()],ac.prototype,`selectionMenuPosition`,void 0),ac=E([S(`paint-app`)],ac);var oc=class extends x{static get styles(){return o`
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
    `}constructor(){super(),this.addEventListener(`keydown`,e=>{[`Space`,`Enter`,`NumpadEnter`].includes(e.code)&&this.dispatchEvent(new MouseEvent(`click`))})}render(){return g` <div class="inline-border">
      <div class="focus-border">
        <slot></slot>
      </div>
    </div>`}};oc=E([S(`paint-button`)],oc);function sc(e=document){let t={capture:!0},n=()=>{e.removeEventListener(`contextmenu`,r,t),e.removeEventListener(`pointerdown`,n,t)},r=e=>{e.preventDefault(),n()};e.addEventListener(`contextmenu`,r,t),e.addEventListener(`pointerdown`,n,t)}var cc={right:`ew-resize`,bottom:`ns-resize`,corner:`nwse-resize`};function lc(e){return e===`right`||e===`bottom`||e===`corner`?e:void 0}function uc(e){return Math.floor((e-1)/2)}function dc(e,t){return Math.floor(t.x)!==Math.floor(e.x)||Math.floor(t.y)!==Math.floor(e.y)}function fc(e,t,n,r){let i=Math.floor(n.x/r),a=Math.floor(n.y/r);return pc(e,{width:e===`bottom`?t.width:i,height:e===`right`?t.height:a})}function pc(e,t){let n=mc(t.width,1,po),r=mc(t.height,1,po);if(n*r<=67108864)return{width:n,height:r};if(e===`corner`){let e=Math.sqrt(mo/(n*r));n=Math.max(1,Math.floor(n*e))}return e===`bottom`||e===`corner`?r=Math.min(r,Math.floor(mo/n)):n=Math.floor(mo/r),{width:n,height:r}}function mc(e,t,n){return Math.max(t,Math.min(n,e))}var hc={across:2,along:2};function gc(e,t,n){return Math.round(e*t/n)}function _c(e,t,n,r){let i={position:e/r,visible:Math.floor(t/r),content:Math.ceil(n/r)};return n>t&&e>=n-t-.5?{...i,position:vc(i)}:i}function vc({visible:e,content:t}){return Math.max(0,t-e)}function yc(e,t){let n=vc(t);return Number.isFinite(e)?Math.min(n,Math.max(0,Math.round(e))):e>0?n:0}function bc(e){return Math.max(0,Math.min(16,Math.floor(e/2)))}function xc(e,t){let n=vc(t);if(n===0||e<8)return;let r=Math.max(8,gc(e,t.visible,t.content)),i=yc(t.position,t);return{offset:gc(e-r,i,n),length:r}}function Sc(e,t,n,r){let i=t-n;return i<=0?0:gc(Math.min(i,Math.max(0,e)),vc(r),i)}function Cc({visible:e}){return Math.max(1,Math.floor(e/4))}function wc(e){return 4*Cc(e)}function Tc(e,t,n){let[r,i]=t?[`ArrowUp`,`ArrowDown`]:[`ArrowLeft`,`ArrowRight`],a={[r]:-Cc(n),[i]:Cc(n),PageUp:-wc(n),PageDown:wc(n),Home:-1/0,End:1/0};return e in a?yc(n.position+a[e],n):void 0}function Ec(e,t){return e<t.offset?-1:+(e>=t.offset+t.length)}function Dc(e,t,n,r){let i=n>e,a=r>t-(i?16:0);return i=n>e-(a?16:0),a=r>t-(i?16:0),{horizontal:i,vertical:a}}var Q=class extends x{constructor(...e){super(...e),this.drawingContext=R,this.inCanvas=!1,this.startSize=os(),this.canvasWidth=this.startSize.width,this.canvasHeight=this.startSize.height,this.pointerDown=!1,this.cancelled=!1,this.previewColor=`primary`,this.lastPointerEventTime=0,this.toolSize=``,this.awaitsLayout=!1,this.scrollBars={horizontal:!1,vertical:!1}}get isPointerHeld(){return this.pointerDown||this.cancelled||!!this.pictureDrag}get scrollPosition(){let{magnifierSize:e}=this.drawingContext,t=this.shadowRoot?.querySelector(`.scroll-container`);return{x:Math.floor((t?.scrollLeft??0)/e),y:Math.floor((t?.scrollTop??0)/e)}}get viewSize(){let e=this.scrollContainer;return{width:e?.clientWidth??0,height:e?.clientHeight??0}}static get styles(){return o`
      :host {
        height: 100%;

        box-sizing: border-box;
        border: 1px solid var(--button-dark);
        border-bottom-color: var(--button-light);
        border-right-color: var(--button-light);

        overflow: hidden;
      }

      /*
       * The scroll bars lie inside the inner edge of the frame, the vertical
       * one to the right of the picture and the horizontal one below it. A
       * bar that is not needed takes no room. Measured in Windows 95 Paint:
       * where both bars meet, a square of the button face fills the corner.
       */
      div.frame {
        height: 100%;

        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        border-bottom-color: var(--button-face);
        border-right-color: var(--button-face);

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

      paint-handle {
        place-self: center;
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

      canvas.preview {
        pointer-events: none;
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
       * The outline of a box that is being stretched inverts every second
       * pixel of what lies under it: white takes a color away from white,
       * and nothing is painted in between.
       */
      div.outline {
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

      div.selection-frame div.line,
      div.outline {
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

      @media print {
        :host,
        * {
          border: 0 !important;
        }

        div.tool-cursor-anchor,
        div.selection-frame,
        div.picture-outline,
        paint-scroll-bar,
        div.scroll-bar-corner {
          display: none;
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
    `}willUpdate(){let e=this.drawingContext.tool.instance,t=Ra(this.drawingContext),n=e===this.tool&&t!==this.toolSize;this.toolSize=t,n&&this.lastPointerPosition&&!this.cancelled&&!this.pictureDrag&&this.onPointerMove({...this.lastPointerPosition,shiftKey:this.drawingContext.shiftKey});let{magnifierSize:r,selection:i}=this.drawingContext,a=this.magnifierSize!==void 0&&r!==this.magnifierSize;a&&(this.keepScrollPosition(this.magnifierSize??1),this.awaitsLayout=!0,this.magnifierFrame=void 0),this.magnifierSize=r,a&&i&&this.finishTool(),e!==this.tool&&(this.pointerDown&&this.cancel(),this.toolCursor=void 0,this.magnifierFrame=void 0,this.finishTool(),M(this.drawingContext.previewContext),this.tool=e)}keepScrollPosition(e){let t=this.scrollContainer;!this.pendingScroll&&t&&(this.pendingScroll={x:Math.floor(t.scrollLeft/e),y:Math.floor(t.scrollTop/e)})}scrollToPendingPosition(e){let t=this.scrollContainer;if(this.pendingScroll&&t){let{magnifierSize:e}=this.drawingContext;t.scrollLeft=this.pendingScroll.x*e,t.scrollTop=this.pendingScroll.y*e,this.syncScrollBars()}e&&(this.pendingScroll=void 0)}forgetTool(){this.tool=void 0}finishTool(){this.tool?.onFinish?.(this.drawingContext)&&this.drawingContext.history?.commit()}getScreenSize(){let{canvas:e,magnifierSize:t}=this.drawingContext;return{width:`${(e?.width??this.canvasWidth)*t}px`,height:`${(e?.height??this.canvasHeight)*t}px`}}render(){let{magnifierSize:e}=this.drawingContext,t=X({transform:`scale(${e})`}),{width:n,height:r}=this.getScreenSize(),i=X({width:n,height:r,"--grid-size":`${e}px`}),a=X({"grid-template-columns":`3px ${n} 3px`,"grid-template-rows":`3px ${r} 3px`});return g`
      <div class="frame">
        <div
          class="scroll-container"
          id="picture-area"
          @scroll="${this.syncScrollBars}"
          @pointerdown="${this.onMarginPointerDown}"
          @contextmenu="${this.onMarginContextMenu}"
          @lostpointercapture="${this.onLostPointerCapture}"
        >
          <div class="document" style="${a}">
            <paint-handle disabled></paint-handle>
            <paint-handle
              disabled
              class="column-middle"
              style="${X(this.getMiddleHandleStyle(`column`))}"
            ></paint-handle>
            <paint-handle disabled></paint-handle>
            <paint-handle
              disabled
              class="row-middle"
              style="${X(this.getMiddleHandleStyle(`row`))}"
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
            ${this.drawingContext.showGrid&&this.drawingContext.magnifierSize>=4?g`<paint-grid style="${i}"></paint-grid>`:``}
            ${this.renderSelectionFrame()} ${this.renderToolCursor()}
            ${this.renderMagnifierFrame()}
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
    `}renderScrollBars(){let{horizontal:e,vertical:t}=this.scrollBars;return g`
      ${e?g`<paint-scroll-bar
            orientation="horizontal"
            ?frozen="${this.drawingContext.text.active}"
            aria-label="Scroll the picture horizontally"
            aria-controls="picture-area"
            @scroll-position="${this.onHorizontalScrollPosition}"
          ></paint-scroll-bar>`:``}
      ${t?g`<paint-scroll-bar
            orientation="vertical"
            ?frozen="${this.drawingContext.text.active}"
            aria-label="Scroll the picture vertically"
            aria-controls="picture-area"
            @scroll-position="${this.onVerticalScrollPosition}"
          ></paint-scroll-bar>`:``}
      ${e&&t?g`<div class="scroll-bar-corner"></div>`:``}
    `}onHorizontalScrollPosition(e){this.scrollContainer&&(this.scrollContainer.scrollLeft=e.detail*this.drawingContext.magnifierSize),this.syncScrollBars()}onVerticalScrollPosition(e){this.scrollContainer&&(this.scrollContainer.scrollTop=e.detail*this.drawingContext.magnifierSize),this.syncScrollBars()}layoutScrollBars(){if(!this.frame||!this.documentArea)return;let{horizontal:e,vertical:t}=Dc(this.frame.clientWidth,this.frame.clientHeight,this.documentArea.offsetWidth,this.documentArea.offsetHeight);this.awaitsLayout=!1,e!==this.scrollBars.horizontal||t!==this.scrollBars.vertical?this.scrollBars={horizontal:e,vertical:t}:this.scrollToPendingPosition(!0),this.syncScrollBars()}syncScrollBars(){let e=this.scrollContainer;if(!e)return;let{magnifierSize:t}=this.drawingContext;Oc(this.horizontalScrollBar,_c(e.scrollLeft,e.clientWidth,e.scrollWidth,t)),Oc(this.verticalScrollBar,_c(e.scrollTop,e.clientHeight,e.scrollHeight,t))}renderSelectionFrame(){let{canvas:e,selection:t,magnifierSize:n,text:r}=this.drawingContext,i=t??ni(r);if(!e||!i||t?.moving)return g``;let{left:a,top:o,right:s,bottom:c,patternOffset:l,handles:u}=Ar(i,n);return g`
      <div class="selection-frame">
        <div class="area" style="${X(this.getFrameAreaSize())}">
          <div class="line" style="${X({left:`${a+3}px`,top:`${o+3}px`,width:`${s-a+1}px`,height:`${c-o+1}px`,"background-position":`${-l.x}px ${-l.y}px`})}"></div>
          ${u.map(({x:e,y:t})=>g`<div
                class="handle"
                style="${X({left:`${e-1+3}px`,top:`${t-1+3}px`})}"
              ></div>`)}
          ${this.renderSelectionOutline(3)}
        </div>
      </div>
    `}renderSelectionOutline(e){let{outline:t}=this.drawingContext.selection??{};return t?this.renderOutline(t,e):g``}renderPictureOutline(){let e=this.pictureDrag?.size;return e?g`<div class="picture-outline">
      <div class="area" style="${X(this.getFrameAreaSize())}">
        ${this.renderOutline({x:0,y:0,...e},3)}
      </div>
    </div>`:g``}getFrameAreaSize(){let{canvas:e,magnifierSize:t}=this.drawingContext,n=(e?.width??this.canvasWidth)*t,r=(e?.height??this.canvasHeight)*t;return{width:`max(${n+6}px, 100cqw)`,height:`max(${r+6}px, 100cqh)`}}renderOutline(e,t){let{magnifierSize:n}=this.drawingContext,{x:r,y:i,width:a,height:o}=e;if(a*n===1||o*n===1)return g``;let s=r*n,c=i*n;return g`<div class="outline" style="${X({left:`${s+t}px`,top:`${c+t}px`,width:`${a*n}px`,height:`${o*n}px`,"background-position":`${-(Math.abs(s)%2)}px ${-(Math.abs(c)%2)}px`})}"></div>`}renderPictureHandle(e){let t=e===`corner`?void 0:{right:`row`,bottom:`column`}[e],n=X({"--handle-cursor":cc[e],...t?this.getMiddleHandleStyle(t):{}});return g`<paint-handle
      data-handle="${e}"
      class="${t?`${t}-middle`:``}"
      style="${n}"
    ></paint-handle>`}getMiddleHandleStyle(e){let{canvas:t,magnifierSize:n}=this.drawingContext,r=(t?.width??this.canvasWidth)*n,i=(t?.height??this.canvasHeight)*n;return e===`row`?{"margin-top":`${uc(i)}px`}:{"margin-left":`${uc(r)}px`}}renderToolCursor(){if(!this.toolCursor)return g``;let{x:e,y:t,size:n,color:r}=this.toolCursor,{magnifierSize:i}=this.drawingContext,a=n*i,o=a<=2,s=X({transform:`translate(${e*i}px, ${t*i}px)`,width:`${a}px`,height:`${a}px`,"border-width":o?`0`:`1px`,"background-color":o?`black`:r});return g`
      <div class="tool-cursor-anchor">
        <div class="tool-cursor-area" style="${X(this.getScreenSize())}">
          <div class="tool-cursor" style="${s}"></div>
        </div>
      </div>
    `}renderMagnifierFrame(){if(!this.magnifierFrame)return g``;let{x:e,y:t,width:n,height:r}=this.magnifierFrame,{magnifierSize:i}=this.drawingContext,a=X({left:`${e*i}px`,top:`${t*i}px`,width:`${n*i}px`,height:`${r*i}px`});return g`
      <div class="tool-cursor-anchor">
        <div class="tool-cursor-area" style="${X(this.getScreenSize())}">
          <div class="magnifier-frame" style="${a}"></div>
        </div>
      </div>
    `}updated(e){e.has(`drawingContext`)&&yr(this.drawingContext),this.updateCursor(),e.has(`scrollBars`)&&this.syncScrollBars(),this.scrollToPendingPosition(e.has(`scrollBars`)||!this.awaitsLayout),this.awaitsLayout&&this.updateComplete.then(()=>this.layoutScrollBars())}firstUpdated(){if(!this.shadowRoot)throw Error(`Shadow root not present.`);this.addEventListener(`tool-cursor`,e=>{this.toolCursor=e.detail??void 0}),this.addEventListener(`magnifier-frame`,e=>{let t=e.detail;this.magnifierFrame=this.inCanvas&&t||void 0}),this.addEventListener(`scroll-picture`,e=>{this.pendingScroll=e.detail,this.requestUpdate()}),this.addEventListener(`selection-move`,()=>{this.drawingContext.selection?.outline?this.requestUpdate():yr(this.drawingContext)}),this.addEventListener(`selection-menu`,e=>this.openSelectionMenu(e.detail));let e=this.shadowRoot.querySelector(`canvas.main`),t=this.shadowRoot.querySelector(`canvas.preview`),n=e.getContext(`2d`,{desynchronized:!0}),r=t.getContext(`2d`,{desynchronized:!0});if(!n||!r)throw Error(`Canvas context not present.`);n.imageSmoothingEnabled=!1,this.drawingContext.canvas=e,this.drawingContext.context=n,this.drawingContext.previewCanvas=t,this.drawingContext.previewContext=r,this.drawingContext.element=this,Vo(this.drawingContext),this.drawingContext.document.dirty=!1,j(this),document.addEventListener(`pointermove`,e=>this.throttledPointerMove(e)),document.addEventListener(`pointerup`,e=>this.onPointerUp(e)),q(`*`,e=>{e.key===`Escape`&&this.onEscape(e)});let i=new ResizeObserver(()=>this.layoutScrollBars());this.frame&&this.documentArea&&(i.observe(this.frame),i.observe(this.documentArea)),this.dispatchEvent(new CustomEvent(`canvas-ready`,{bubbles:!0,composed:!0}))}throttledPointerMove(e){if(this.pictureDrag&&e.pointerId!==this.pictureDrag.pointerId)return;if((this.pointerDown||this.pictureDrag)&&this.isOtherButtonPressed(e)){sc(),this.cancel();return}if(this.pictureDrag){this.movePictureHandle(e);return}if(this.cancelled){if(e.buttons!==0){this.setLastPointerPosition(e);return}this.endCancel()}let t=Date.now();t-this.lastPointerEventTime<8||(this.lastPointerEventTime=t,this.onPointerMove(e))}getToolEventArgs(e,t){let n=this.pointerDown?this.previewColor:`primary`,r=n===`primary`?`secondary`:`primary`,i={stroke:{key:n,value:this.drawingContext.colors[n]},fill:{key:r,value:this.drawingContext.colors[r]}};return[e,t,this.drawingContext,i]}onPointerDown(e){if(this.pictureDrag)e.preventDefault();else if(e.button===2&&sc(),this.drawingContext.text.active)this.endCancel(),this.setLastPointerPosition(e),this.endText(),e.preventDefault();else{if(this.pointerDown=!0,this.endCancel(),this.setLastPointerPosition(e),this.previewColor=e.button===2?`secondary`:`primary`,this.endText(),this.tool?.onPointerDown){let{x:t,y:n}=this.getCoordinates(e);this.tool.onPointerDown(...this.getToolEventArgs(t,n),this.getScreenPosition(e))}e.preventDefault()}}endText(){this.drawingContext.text.active=!1,L(this.drawingContext),this.textArea?.commitTextBox(),j(this)}onPointerMove(e){this.setLastPointerPosition(e);let{x:t,y:n}=this.getCoordinates(e);this.inCanvas&&this.dispatchCoordinates(t,n),this.tool?.onPointerHover&&this.tool.onPointerHover(...this.getToolEventArgs(t,n)),this.pointerDown&&this.tool?.onPointerMove&&this.tool.onPointerMove(...this.getToolEventArgs(t,n),this.getScreenPosition(e)),this.updateCursor()}onPointerUp(e){if(this.pictureDrag){e.pointerId===this.pictureDrag.pointerId&&this.releasePictureHandle(e);return}if(!this.pointerDown){this.cancelled&&(this.setLastPointerPosition(e),this.endCancel());return}this.setLastPointerPosition(e);let{x:t,y:n}=this.getCoordinates(e),r=this.tool?.onPointerUp?.(...this.getToolEventArgs(t,n),this.getScreenPosition(e));this.dispatchCoordinates(t,n),r?this.drawingContext.history?.commit():r!==!1&&this.drawingContext.history?.commitIfChanged(),this.pointerDown=!1,this.tool?.onPointerHover&&this.tool.onPointerHover(...this.getToolEventArgs(t,n))}cancel(){if(this.pictureDrag){this.cancelPictureDrag();return}let{history:e,previewContext:t,selection:n,text:r}=this.drawingContext,i=this.pointerDown;if(this.pointerDown=!1,!i&&r.active?this.textArea?.discardTextBox():!i&&n?this.finishTool():i?this.tool?.onDragCancel?.(this.drawingContext)||(this.tool?.onCancel?.(this.drawingContext),M(t),e?.revert()):this.tool?.onCancel?.(this.drawingContext),i&&(this.cancelled=!0,this.toolCursor=void 0,this.updateCursor()),this.dispatchEvent(new CustomEvent(`area`,{bubbles:!0,composed:!0})),this.lastPointerPosition){let{x:e,y:t}=this.getCoordinates(this.lastPointerPosition);this.dispatchCoordinates(e,t)}}pressPictureHandle(e,t){this.endCancel(),this.pictureDrag={handle:e,pointerId:t.pointerId,press:{x:t.clientX,y:t.clientY}},this.previewColor=`primary`,this.setLastPointerPosition(t);try{t.target.setPointerCapture(t.pointerId)}catch{}this.updateCursor(),t.preventDefault()}movePictureHandle(e){this.setLastPointerPosition(e);let t=this.pictureDrag,n={x:e.clientX,y:e.clientY};t&&(t.size||dc(t.press,n))&&this.showPictureSize(this.getScreenPosition(e))}releasePictureHandle(e){this.movePictureHandle(e);let t=this.pictureDrag?.size;this.pictureDrag=void 0,P(this);let{canvas:n,history:r}=this.drawingContext;t&&(t.width!==n?.width||t.height!==n.height)&&(Ho(this.drawingContext,t.width,t.height),r?.commit(),ss(t)),this.requestUpdate(),this.updateCursor()}cancelPictureDrag(){this.cancelled=!0,this.discardPictureDrag()}discardPictureDrag(){this.pictureDrag=void 0,P(this),this.requestUpdate(),this.updateCursor()}onLostPointerCapture(e){e.pointerId===this.pictureDrag?.pointerId&&this.discardPictureDrag()}showPictureSize(e){let t=this.pictureDrag,{canvas:n,magnifierSize:r}=this.drawingContext;t&&n&&(t.size||(this.endText(),J(this.drawingContext),M(this.drawingContext.previewContext)),t.size=fc(t.handle,{width:n.width,height:n.height},e,r),this.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0})),gt(t.size.width,t.size.height,this),this.requestUpdate())}endCancel(){this.cancelled&&(this.cancelled=!1,this.updateCursor())}onEscape(e){e.composedPath().some(e=>e instanceof HTMLElement&&e.tagName.toLowerCase().startsWith(`paint-dialog`))||Ye()||this.cancelled||this.cancel()}isOtherButtonPressed({buttons:e}){return!!(e&(this.previewColor===`primary`?2:1))}setLastPointerPosition({clientX:e,clientY:t,shiftKey:n=!1,ctrlKey:r=!1,metaKey:i=!1}){r||=i,this.lastPointerPosition={clientX:e,clientY:t,shiftKey:n,ctrlKey:r},this.drawingContext.shiftKey=n,this.drawingContext.ctrlKey=r}dispatchCoordinates(e,t){let{canvas:n}=this.drawingContext,r=this.inCanvas&&n?{x:Math.max(0,Math.min(n.width,e)),y:Math.max(0,Math.min(n.height,t))}:void 0;this.dispatchEvent(new CustomEvent(`coordinate`,{detail:r,bubbles:!0,composed:!0}))}onPointerEnter(){this.inCanvas=!0,this.updateCursor()}updateCursor(){let{canvas:e,tool:t}=this.drawingContext;if(!e)return;let n=t.cursor??`default`,r;if(this.pictureDrag)r=cc[this.pictureDrag.handle],n=r;else if(this.cancelled)n=`default`;else if(this.lastPointerPosition&&this.tool?.getCursor){let{x:e,y:t}=this.getCoordinates(this.lastPointerPosition),i=this.getScreenPosition(this.lastPointerPosition);r=this.tool.getCursor(e,t,this.drawingContext,i),n=r??n}e.style.cursor=n,this.scrollContainer&&(this.scrollContainer.style.cursor=r??``),e.parentElement&&e.parentElement.classList.toggle(`fixed-cursor`,!!r||this.cancelled)}onMarginPointerDown(e){let t=this.getPictureHandle(e);this.isOnFrameInMargin(e)?this.onPointerDown(e):t&&e.button===0&&!this.pointerDown&&!this.pictureDrag&&this.pressPictureHandle(t,e)}onMarginContextMenu(e){(this.isOnFrameInMargin(e)||this.getPictureHandle(e))&&e.preventDefault()}getPictureHandle({target:e}){return e instanceof HTMLElement?lc(e.dataset.handle):void 0}isOnFrameInMargin(e){let{canvas:t,magnifierSize:n,selection:r}=this.drawingContext;return!t||!r||e.target===t?!1:!!Mr(Ar(r,n),this.getScreenPosition(e))}openSelectionMenu({point:e,onPress:t}){let{canvas:n,magnifierSize:r}=this.drawingContext;if(!n)return;t&&(this.pointerDown=!1);let{left:i,top:a}=n.getBoundingClientRect();this.dispatchEvent(new CustomEvent(`open-context-menu`,{detail:{x:i+e.x*r,y:a+e.y*r},bubbles:!0,composed:!0}))}onPointerLeave(){this.inCanvas=!1,this.toolCursor=void 0,this.magnifierFrame=void 0,this.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0}))}getScreenPosition({clientX:e,clientY:t}){if(!this.drawingContext.canvas)throw Error(`Canvas not initialized yet.`);let{left:n,top:r}=this.drawingContext.canvas.getBoundingClientRect();return{x:e-n,y:t-r}}getCoordinates({clientX:e,clientY:t}){if(!this.drawingContext.canvas)throw Error(`Canvas not initialized yet.`);let{left:n,top:r}=this.drawingContext.canvas.getBoundingClientRect();return{x:Math.floor((e-n)/this.drawingContext.magnifierSize),y:Math.floor((t-r)/this.drawingContext.magnifierSize)}}};E([C()],Q.prototype,`drawingContext`,void 0),E([C({attribute:!1})],Q.prototype,`inCanvas`,void 0),E([C({attribute:!1})],Q.prototype,`tool`,void 0),E([C({attribute:!1})],Q.prototype,`canvasWidth`,void 0),E([C({attribute:!1})],Q.prototype,`canvasHeight`,void 0),E([T(`paint-text-area`)],Q.prototype,`textArea`,void 0),E([w()],Q.prototype,`toolCursor`,void 0),E([w()],Q.prototype,`magnifierFrame`,void 0),E([w()],Q.prototype,`scrollBars`,void 0),E([T(`div.frame`)],Q.prototype,`frame`,void 0),E([T(`div.scroll-container`)],Q.prototype,`scrollContainer`,void 0),E([T(`div.document`)],Q.prototype,`documentArea`,void 0),E([T(`paint-scroll-bar[orientation="horizontal"]`)],Q.prototype,`horizontalScrollBar`,void 0),E([T(`paint-scroll-bar[orientation="vertical"]`)],Q.prototype,`verticalScrollBar`,void 0),Q=E([S(`paint-canvas`)],Q);function Oc(e,{position:t,visible:n,content:r}){e&&(e.position=t,e.visible=n,e.content=r)}var kc=class extends x{constructor(...e){super(...e),this.drawingContext=R}static get styles(){return o`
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
    `}render(){return g`
      <paint-color-switcher
        primaryColor="${this.drawingContext.colors.primary}"
        secondaryColor="${this.drawingContext.colors.secondary}"
        @pointerdown="${e=>this.swapColors(e)}"
      >
      </paint-color-switcher>
      ${this.drawingContext.palette.map((e,t)=>g` <paint-color-picker
            .index="${t}"
            .drawingContext="${this.drawingContext}"
          >
          </paint-color-picker>`)}
    `}swapColors({pointerType:e}){if([`pen`,`touch`].includes(e)){let{primary:e,secondary:t}=this.drawingContext.colors;this.drawingContext.colors.primary=t,_r(this.drawingContext,e),j(this)}}};E([C()],kc.prototype,`drawingContext`,void 0),kc=E([S(`paint-color-box`)],kc);var Ac=class extends x{constructor(...e){super(...e),this.drawingContext=R,this.index=0,this.onEditColor=()=>{let e=this.drawingContext.selectedPaletteIndex;this.index===e&&this.openColorPicker()}}connectedCallback(){super.connectedCallback(),this.addEventListener(`click`,()=>{this.dispatchColorEvent(`primary`)}),this.addEventListener(`contextmenu`,e=>{this.dispatchColorEvent(`secondary`),e.preventDefault()}),this.addEventListener(`dblclick`,()=>{this.openColorPicker()}),this.drawingContext.element?.addEventListener(`edit-color`,this.onEditColor)}disconnectedCallback(){super.disconnectedCallback(),this.drawingContext.element?.removeEventListener(`edit-color`,this.onEditColor)}get color(){return this.drawingContext.palette[this.index]}static get styles(){return o`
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
    `}openColorPicker(){try{this.colorInput.showPicker()}catch{this.colorInput.focus(),this.colorInput.click()}}onChange(e){let t=e.target;this.drawingContext.palette[this.index]=t.value,this.drawingContext.colors.primary=t.value,j(this)}dispatchColorEvent(e){this.drawingContext.selectedPaletteIndex=this.index,e===`secondary`?_r(this.drawingContext,this.color):this.drawingContext.colors.primary=this.color,j(this)}render(){return g`<div
        class="frame"
        style="${X({"background-color":this.color})}"
      ></div>
      <input type="color" .value="${this.color}" @change="${this.onChange}" />`}};E([C()],Ac.prototype,`drawingContext`,void 0),E([C({type:Number})],Ac.prototype,`index`,void 0),E([T(`input`)],Ac.prototype,`colorInput`,void 0),Ac=E([S(`paint-color-picker`)],Ac);var jc=class extends x{constructor(...e){super(...e),this.primaryColor=``,this.secondaryColor=``}static get styles(){return o`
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
    `}render(){return g`
      <div class="frame">
        <div class="color primary">
          <div
            style="${X({"background-color":this.primaryColor})}"
          ></div>
        </div>
        <div class="color secondary">
          <div
            style="${X({"background-color":this.secondaryColor})}"
          ></div>
        </div>
      </div>
    `}};E([C()],jc.prototype,`primaryColor`,void 0),E([C()],jc.prototype,`secondaryColor`,void 0),jc=E([S(`paint-color-switcher`)],jc);var Mc=class extends x{static get styles(){return o`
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
    `}render(){return g``}};Mc=E([S(`paint-grid`)],Mc);var Nc=class extends x{static get styles(){return o`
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
    `}render(){return g``}};Nc=E([S(`paint-handle`)],Nc);var Pc=class extends x{static get styles(){return o`
      :host {
        box-sizing: border-box;
        border: 1px solid var(--button-dark);
        border-bottom-color: var(--button-light);
        border-right-color: var(--button-light);

        display: flex;
        align-items: flex-end;
      }
    `}render(){return g`<slot></slot>`}};Pc=E([S(`paint-inset-container`)],Pc);function Fc({instance:e,entries:t},n){return!!(t||e&&(!e.canExecute||e.canExecute(n)))}function Ic(e,t,{key:n,ctrlKey:r,metaKey:i},a){switch(n){case`ArrowDown`:return Lc(e,t,1);case`ArrowUp`:return Lc(e,t,-1);case`Enter`:return Rc(e[t],t,a);case`Escape`:case`Alt`:case`F10`:return{type:`close`}}if(n.length!==1||r||i)return{type:`none`};let o=e.findIndex(e=>!(`separator`in e)&&e.mnemonic?.toLowerCase()===n.toLowerCase());return o<0?{type:`none`}:Rc(e[o],o,a)}function Lc(e,t,n){let r=e.length,i=t<0&&n<0?r:t;for(let t=0;t<r;t++)if(i=(i+n+r)%r,!(`separator`in e[i]))return{type:`highlight`,index:i};return{type:`none`}}function Rc(e,t,n){return e&&!(`separator`in e)&&n(e)?{type:`choose`,index:t}:{type:`close`}}var zc=class extends x{static get styles(){return o`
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

      div.frame:focus {
        outline: none;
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

      .menu-entry:not(.highlighted) paint-menu {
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
    `}constructor(){super(),this.entries=[],this.drawingContext=R,this.hideShortcuts=!1,this.highlighted=-1,this.addEventListener(`click`,e=>e.stopPropagation()),this.addEventListener(`action-executed`,()=>this.highlighted=-1)}render(){return g` <div
      class="frame"
      role="menu"
      tabindex="-1"
      aria-label="${this.label??v}"
      aria-activedescendant="${this.highlighted<0?v:`entry-${this.highlighted}`}"
    >
      ${this.entries.map((e,t)=>this.getMenuEntry(e,t))}
    </div>`}getMenuEntry(e,t){if(`separator`in e)return g` <paint-ruler role="separator"></paint-ruler>`;let n=!!e.instance?.isChecked;return g`
      <div
        id="entry-${t}"
        class="${this.getEntryClass(e,t)}"
        role="${n?`menuitemcheckbox`:`menuitem`}"
        aria-checked="${n?this.isChecked(e):v}"
        aria-disabled="${this.isDisabled(e)}"
        aria-haspopup="${e.entries?`menu`:v}"
        aria-expanded="${e.entries?t===this.highlighted:v}"
        aria-label="${e.entries?e.caption:v}"
        @click="${()=>this.execute(e)}"
        @pointerup="${t=>this.onPointerUp(t,e)}"
        @pointerenter="${()=>this.highlightUnderPointer(t)}"
        @pointermove="${()=>this.highlightUnderPointer(t)}"
        @pointerdown="${()=>this.highlightUnderPointer(t)}"
        @pointerleave="${()=>this.highlight(-1)}"
      >
        <span class="selection">
          ${this.isChecked(e)?g` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9">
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
        <span>${O(e.caption,e.mnemonic)}</span>
        ${this.renderShortcut(e)}
        <span class="opener">
          ${e.entries?g` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 7">
                  <path d="M0,0v7h1V6h1V5h1V4h1V3H3V2H2V1H1V0H0z" />
                </svg>
                <paint-menu
                  class="submenu"
                  .label="${e.caption}"
                  .entries="${e.entries}"
                  .drawingContext="${this.drawingContext}"
                ></paint-menu>`:``}
        </span>
      </div>
    `}isChecked(e){return!!(e.instance?.isChecked&&e.instance.isChecked(this.drawingContext))}isDisabled(e){return!Fc(e,this.drawingContext)}handleKey(e){let t=Ic(this.entries,this.highlighted,e,e=>Fc(e,this.drawingContext));return t.type===`highlight`?this.highlight(t.index):t.type===`choose`&&this.execute(this.entries[t.index]),t.type===`close`}takeFocus(){this.renderRoot.querySelector(`div.frame`)?.focus({preventScroll:!0})}getEntryClass(e,t){return[`menu-entry`,this.isDisabled(e)?`disabled`:``,t===this.highlighted?`highlighted`:``].join(` `)}highlight(e){this.highlighted=e;let t=this.entries[e];this.setHelpText(t&&`helpText`in t?t.helpText:void 0)}highlightUnderPointer(e){this.highlighted!==e&&this.highlight(e)}onPointerUp(e,t){e.button===2&&this.execute(t)}renderShortcut({shortcut:e}){return this.hideShortcuts||!e?g`<span></span>`:g`<span class="shortcut">${e}</span>`}execute(e){!this.isDisabled(e)&&e.instance?.execute&&(this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e.instance.execute.bind(e.instance),bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`action-executed`,{bubbles:!0,composed:!0})))}setHelpText(e){this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:e,bubbles:!0,composed:!0}))}};E([C()],zc.prototype,`entries`,void 0),E([C()],zc.prototype,`drawingContext`,void 0),E([C({type:Boolean})],zc.prototype,`hideShortcuts`,void 0),E([C()],zc.prototype,`label`,void 0),E([w()],zc.prototype,`highlighted`,void 0),zc=E([S(`paint-menu`)],zc);var Bc=class extends x{static get styles(){return o`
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
    `}constructor(){super(),this.entries=[],this.drawingContext=R,this.activeMenu=null,document.addEventListener(`click`,()=>this.activeMenu=null),this.addEventListener(`action-executed`,()=>this.activeMenu=null)}render(){return g`
      <ul @click="${e=>e.stopPropagation()}">
        ${this.entries.map(e=>g`
            <li
              @click="${()=>this.onClick(e)}"
              @pointerenter="${()=>this.onPointerEnter(e)}"
              @pointerleave="${()=>this.onPointerLeave()}"
              class="${this.activeMenu===e?`active`:``}"
            >
              ${O(e.caption,e.mnemonic)}
              <paint-menu
                .label="${e.caption}"
                .entries="${e.entries}"
                .drawingContext="${this.drawingContext}"
              >
              </paint-menu>
            </li>
          `)}
      </ul>
    `}onClick(e){this.activeMenu=this.activeMenu===e?null:e}onPointerEnter(e){this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:e.helpText,bubbles:!0,composed:!0})),this.activeMenu&&=e}onPointerLeave(){this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0}))}};E([C()],Bc.prototype,`entries`,void 0),E([C()],Bc.prototype,`drawingContext`,void 0),E([C({attribute:!1})],Bc.prototype,`activeMenu`,void 0),Bc=E([S(`paint-menu-bar`)],Bc);var Vc=class extends x{static get styles(){return o`
      :host {
        display: block;
        border-top: 1px solid var(--button-dark);
        border-bottom: 1px solid var(--button-light);
      }
    `}render(){return g``}};Vc=E([S(`paint-ruler`)],Vc);var Hc=400,Uc=60,$=class extends x{constructor(...e){super(...e),this.orientation=`vertical`,this.position=0,this.visible=0,this.content=0,this.frozen=!1,this.length=0,this.resizeObserver=new ResizeObserver(([e])=>{let{width:t,height:n}=e.contentRect;this.length=Math.round(this.isVertical?n:t)}),this.onPointerDown=e=>{if(e.preventDefault(),e.button!==0||this.pressedPart||this.frozen)return;this.pointerId=e.pointerId,this.setPointerCapture(e.pointerId),this.pointer=this.getPointer(e);let t=this.getPart(this.pointer.along);if(this.pressedPart=t,t===`thumb`){let e=xc(this.trackLength,this.metrics);this.drag={pointer:this.pointer.along,offset:e?.offset??0,position:this.position}}else this.step(),this.repeatTimer=setTimeout(()=>this.repeat(),Hc)},this.onPointerMove=e=>{this.pressedPart&&e.pointerId===this.pointerId&&(e.stopPropagation(),e.buttons&1?(this.pointer=this.getPointer(e),this.drag&&this.moveThumb(this.drag,this.pointer)):this.endPress())},this.onPointerUp=e=>{this.pressedPart&&e.pointerId===this.pointerId&&(e.stopPropagation(),this.endPress())},this.onKeyDown=e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||this.frozen)return;let t=Tc(e.key,this.isVertical,this.metrics);t!==void 0&&(e.preventDefault(),e.stopPropagation(),this.requestPosition(t))},this.onContextMenu=e=>{e.preventDefault()}}static get styles(){return o`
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
       * their outer edge. The outer edge is the button face along the top
       * and the left. The bottom and the right reach into the corners.
       */
      div.button,
      div.thumb {
        box-sizing: border-box;
        background-color: var(--button-face);
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face),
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
    `}get isVertical(){return this.orientation===`vertical`}get metrics(){let{position:e,visible:t,content:n}=this;return{position:e,visible:t,content:n}}get arrowLength(){return bc(this.length)}get trackLength(){return Math.max(0,this.length-2*this.arrowLength)}get thumb(){if(this.frozen)return;let e=xc(this.trackLength,this.metrics);return e&&this.dragOffset!==void 0?{...e,offset:this.dragOffset}:e}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`scrollbar`),this.tabIndex=0,this.resizeObserver.observe(this),this.addEventListener(`keydown`,this.onKeyDown),this.addEventListener(`pointerdown`,this.onPointerDown),this.addEventListener(`pointermove`,this.onPointerMove),this.addEventListener(`pointerup`,this.onPointerUp),this.addEventListener(`pointercancel`,this.onPointerUp),this.addEventListener(`lostpointercapture`,this.onPointerUp),this.addEventListener(`contextmenu`,this.onContextMenu)}disconnectedCallback(){super.disconnectedCallback(),this.resizeObserver.disconnect(),this.endPress()}updated(e){e.has(`orientation`)&&this.setAttribute(`aria-orientation`,this.orientation),this.setAttribute(`aria-valuemin`,`0`),this.setAttribute(`aria-valuemax`,`${vc(this.metrics)}`),this.setAttribute(`aria-valuenow`,`${yc(this.position,this.metrics)}`)}render(){let e=this.isVertical;return g`
      ${this.renderButton(`start`,e?`M7,6h1v1h1v1h1v1h1v1H4V9h1V8h1V7h1z`:`M8,4h1v7H8V10H7V9H6V8H5V7h1V6h1V5h1z`)}
      <div class="track">${this.renderHeldTrack()} ${this.renderThumb()}</div>
      ${this.renderButton(`end`,e?`M4,6h7v1h-1v1H9v1H8v1H7V9H6V8H5V7H4z`:`M6,4h1v1h1v1h1v1h1v1H9v1H8v1H7v1H6z`)}
    `}renderButton(e,t){let n=X({[this.isVertical?`height`:`width`]:`${this.arrowLength}px`});return g`
      <div class="button ${this.pressedPart===e&&this.isPressOver(e)?`pressed`:``}" style="${n}">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="${t}" />
        </svg>
      </div>
    `}renderThumb(){let{thumb:e}=this;return e?g`<div
      class="thumb"
      style="${X(this.getTrackSpan(e.offset,e.length))}"
    ></div>`:g``}renderHeldTrack(){let{pressedPart:e,thumb:t}=this;return!t||e!==`track-before`&&e!==`track-after`||!this.isPressOver(e)?g``:g`<div class="held-track" style="${X(e===`track-before`?this.getTrackSpan(0,t.offset):this.getTrackSpan(t.offset+t.length,this.trackLength-t.offset-t.length))}"></div>`}getTrackSpan(e,t){return this.isVertical?{top:`${e}px`,height:`${t}px`}:{left:`${e}px`,width:`${t}px`}}getPart(e){let{arrowLength:t}=this;if(e<t)return`start`;if(e>=this.length-t)return`end`;let n=xc(this.trackLength,this.metrics),r=n?Ec(e-t,n):0;return r===0?n?`thumb`:`track-after`:r<0?`track-before`:`track-after`}isPressOver(e){let{pointer:t}=this;return t?t.across>=0&&t.across<16&&t.along>=0&&t.along<this.length&&this.getPart(t.along)===e:!1}getPointer({clientX:e,clientY:t}){let{left:n,top:r}=this.getBoundingClientRect(),i=e-n,a=t-r;return this.isVertical?{along:a,across:i}:{along:i,across:a}}repeat(){this.step(),this.repeatTimer=setTimeout(()=>this.repeat(),Uc)}step(){let{pressedPart:e}=this;if(!e||!this.isPressOver(e))return;let t=e===`start`||e===`end`?Cc(this.metrics):wc(this.metrics),n=e===`start`||e===`track-before`;this.requestPosition(this.position+(n?-t:t))}moveThumb(e,t){let n=xc(this.trackLength,this.metrics);if(!n)return;let r=hc.across*16,i=hc.along*16;if(!(t.across>=-r&&t.across<16+r&&t.along>=-i&&t.along<this.length+i)){this.dragOffset=e.offset,this.restorePosition(e.position);return}let a=this.trackLength-n.length,o=e.offset+t.along-e.pointer;this.dragOffset=Math.min(a,Math.max(0,Math.round(o))),this.dragOffset===e.offset?this.restorePosition(e.position):this.requestPosition(Sc(this.dragOffset,this.trackLength,n.length,this.metrics))}endPress(){clearTimeout(this.repeatTimer),this.repeatTimer=void 0,this.pressedPart=void 0,this.pointer=void 0,this.drag=void 0,this.dragOffset=void 0;let{pointerId:e}=this;this.pointerId=void 0,e!==void 0&&this.hasPointerCapture(e)&&this.releasePointerCapture(e)}requestPosition(e){this.restorePosition(yc(e,this.metrics))}restorePosition(e){e!==this.position&&this.dispatchEvent(new CustomEvent(`scroll-position`,{detail:e}))}};E([C({reflect:!0})],$.prototype,`orientation`,void 0),E([C({attribute:!1})],$.prototype,`position`,void 0),E([C({attribute:!1})],$.prototype,`visible`,void 0),E([C({attribute:!1})],$.prototype,`content`,void 0),E([C({type:Boolean,reflect:!0})],$.prototype,`frozen`,void 0),E([w()],$.prototype,`length`,void 0),E([w()],$.prototype,`pressedPart`,void 0),E([w()],$.prototype,`pointer`,void 0),E([w()],$.prototype,`dragOffset`,void 0),$=E([S(`paint-scroll-bar`)],$);var Wc=class extends x{constructor(...e){super(...e),this.helpText=``,this.coordinateText=``,this.areaText=``}static get styles(){return o`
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
    `}render(){return g`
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
    `}};E([C()],Wc.prototype,`helpText`,void 0),E([C()],Wc.prototype,`coordinateText`,void 0),E([C()],Wc.prototype,`areaText`,void 0),Wc=E([S(`paint-status-bar`)],Wc);function Gc(e){e.includes(`BlinkMacSystemFont`)&&console.warn(`break-styled-lines: Using BlinkMacSystemFont can cause Chrome to crash in certain environments!`)}function Kc(e){return Array.isArray(e)&&(e.length>0?typeof e[0]==`string`:!0)}function qc(e){return Array.isArray(e)&&(e.length>0?!Kc(e):!0)}function Jc(e,t,n,r){let{lastLineWidth:i,lines:a}=e.text.split(``).reduce((e,t)=>{let n=e[e.length-1]||``,r=n.slice(-1);return t===` `&&r!==` `||t!==` `&&r===` `?[...e,t]:[...e.slice(0,-1),`${n}${t}`]},[]).reduce((n,i)=>{r.font=e.font;let{width:a}=r.measureText(i),o=n.lastLineWidth+a;if(o<=t){let e=[...n.lines.slice(-1),i].join(``);return{lastLineWidth:o,lines:[...n.lines.slice(0,-1),e]}}if(a>t&&n.lastLineWidth===0)return{lastLineWidth:a,lines:[...n.lines.slice(0,-1),i]};let s=n.lines.slice(-1).join(``),c=[...n.lines.slice(0,-1),s.trimEnd()];return i.trim().length===0?{lastLineWidth:0,lines:[...c,``]}:{lastLineWidth:a,lines:[...c,i]}},{lastLineWidth:n,lines:[]});return{lastLineWidth:i,text:a.join(`
`)}}function Yc(e,t){let n=`OffscreenCanvas`in window,r=document.createElement(`canvas`),i=n?r.transferControlToOffscreen():r;i.width=t;let a=i.getContext(`2d`);return a?e.reduce((e,n)=>{let{lastLineWidth:r,text:i}=Jc(n,t,e.lastLineWidth,a);return{lastLineWidth:r,lines:[...e.lines,i]}},{lastLineWidth:0,lines:[]}).lines:(console.warn(`No canvas context was found, so the string was left as is!`),e.map(({text:e})=>e))}function Xc(e,t){return qc(e)?e.map(({text:e,font:n})=>({text:Qc(e),font:n||t})):Kc(e)?e.map(e=>({text:Qc(e),font:t})):[{text:Qc(e),font:t}]}var Zc=/(\r\n|\n|\r)/gm;function Qc(e){return e.replace(Zc,` `)}function $c(e,t,n){Gc(n);let r=Xc(e,n);return Kc(e)||qc(e)?Yc(r,t):Yc(r,t)[0]}var el=$c,tl=530,nl=class extends x{constructor(...e){super(...e),this.editingActive=!1,this.drawingContext=R}static get styles(){return o`
      /* The box is placed from the upper left corner of the picture. */
      :host {
        position: relative;
        place-self: start;
        width: 0;
        height: 0;
      }

      textarea,
      div.mirror {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        border: 0;
        /* The lines begin in the second column of the box. */
        padding: 0 1px;
        white-space: pre-wrap;
        overflow-wrap: break-word;
      }

      textarea {
        background-color: transparent;
        color: transparent;
        caret-color: transparent;
        resize: none;
        outline: 0;
        overflow: hidden;
      }

      textarea::selection {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      div.mirror {
        visibility: hidden;
        pointer-events: none;
      }

      div.caret {
        position: absolute;
        top: 0;
        left: 0;
        width: 2px;
        background-color: white;
        mix-blend-mode: difference;
        pointer-events: none;
        animation: blink ${tl*2}ms steps(1) infinite;
      }

      div.caret[hidden] {
        display: none;
      }

      @keyframes blink {
        50% {
          visibility: hidden;
        }
      }
    `}firstUpdated(e){if(super.firstUpdated(e),!this.textarea)throw Error(`Textarea not found.`);let t=this.textarea;t.addEventListener(`input`,()=>{requestAnimationFrame(()=>t.scrollTop=0),this.drawPreview()}),t.addEventListener(`keydown`,e=>{e.key===`Escape`&&!Ye()&&this.discardTextBox()}),t.addEventListener(`beforeinput`,e=>{Ye()&&e.preventDefault()});for(let e of[`input`,`selectionchange`,`keyup`,`pointerup`])t.addEventListener(e,()=>this.updateCaret());t.addEventListener(`focus`,()=>this.updateCaret()),t.addEventListener(`blur`,e=>{this.keepKeys(e),this.updateCaret()})}keepKeys({relatedTarget:e}){let t=!e&&!Ye();this.drawingContext.text.active&&t&&this.textarea?.focus({preventScroll:!0})}render(){let{context:e,previewContext:t,text:n}=this.drawingContext;this.style.display=n.active?`block`:`none`,this.editingActive&&!n.active&&this.commitTextBox(),this.editingActive=n.active,e&&t&&n.active&&(this.textarea?.focus(),this.textarea?.scroll(0,0),this.drawPreview());let r=X(this.getTextAreaStyle());return g`<div class="mirror" style="${r}"></div>
      <textarea style="${r}"></textarea>
      <div class="caret" hidden></div>`}updated(e){super.updated(e),this.updateCaret()}updateCaret(){let{caret:e,mirror:t,textarea:n}=this;if(!e||!t||!n)return;let{selectionStart:r,selectionEnd:i,value:a}=n,o=this.shadowRoot?.activeElement===n;if(e.hidden=!this.drawingContext.text.active||!o||r!==i,e.hidden)return;let s=document.createElement(`span`);s.textContent=`​`,t.replaceChildren(a.slice(0,i),s);let{x:c=0,y:l=0}=this.drawingContext.text,u=this.getLineHeight(),d=Math.floor(s.offsetTop/u)*u;e.style.transform=`translate(${c+s.offsetLeft}px, ${l+d}px)`,e.style.height=`${Math.ceil(u)}px`;for(let t of e.getAnimations())t.currentTime=0}getLineHeight(){let{previewContext:e,text:t}=this.drawingContext;return e?ai(e,t):t.size}getTextAreaStyle(){let{width:e,height:t,x:n,y:r,font:i,size:a,bold:o,italic:s,underline:c}=this.drawingContext.text;return{width:`${e}px`,height:`${t}px`,transform:`translate(${n}px, ${r}px)`,"font-family":ri(i),"font-size":`${a}px`,"font-weight":o?`bold`:`normal`,"font-style":s?`italic`:`normal`,"text-decoration":c?`underline`:`none`,"line-height":`${this.getLineHeight()}px`}}drawPreview(){this.drawingContext.previewContext&&(M(this.drawingContext.previewContext),this.drawTextBox(this.drawingContext.previewContext))}commitTextBox(){this.editingActive&&!this.drawingContext.text.active&&this.textarea&&this.drawingContext.previewContext&&this.drawingContext.context&&(this.editingActive=!1,M(this.drawingContext.previewContext),this.textarea.value!==``&&this.drawTextBox(this.drawingContext.context),this.textarea.value=``,this.endTextBox(),this.drawingContext.history?.commitIfChanged())}discardTextBox(){let{previewContext:e,text:t}=this.drawingContext;this.editingActive&&this.textarea&&(this.editingActive=!1,t.active=!1,L(this.drawingContext),M(e),this.textarea.value=``,this.endTextBox(),j(this.drawingContext.element))}endTextBox(){P(this.drawingContext.element),this.updateCaret()}drawTextBox(e){let{x:t,y:n,width:r,height:i,size:a,underline:o}=this.drawingContext.text;this.drawingContext.drawOpaque&&(e.fillStyle=this.drawingContext.colors.secondary,e.fillRect(t??0,n??0,r??0,i??0)),e.fillStyle=this.drawingContext.colors.primary;let s=ai(e,this.drawingContext.text);e.font=ii(this.drawingContext.text);let c=(r??0)-2;(this.textarea?.value??``).split(`
`).map(t=>el(t,c,e.font).split(`
`)).reduce((e,t)=>e.concat(t),[]).forEach((r,c)=>{let l=(t??0)+1,u=(n??0)+a+s*c;if(!(u-(n??0)>=(i??0))&&(e.fillText(r,l,u),o)){let{width:t}=e.measureText(r);e.fillRect(l,u+1,t,1)}})}};E([C()],nl.prototype,`drawingContext`,void 0),E([T(`textarea`)],nl.prototype,`textarea`,void 0),E([T(`div.caret`)],nl.prototype,`caret`,void 0),E([T(`div.mirror`)],nl.prototype,`mirror`,void 0),nl=E([S(`paint-text-area`)],nl);var rl=class extends x{static get styles(){return o`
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
    `}constructor(){super(),this.addEventListener(`pointerenter`,()=>this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:this.tool?.helpText??``,bubbles:!0,composed:!0}))),this.addEventListener(`pointerleave`,()=>this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0})))}render(){return g`
      <div class="wrapper">
        <div
          class="tool"
          style="${X({"background-position":this.tool?.imagePosition})}"
        ></div>
      </div>
    `}};E([C()],rl.prototype,`tool`,void 0),rl=E([S(`paint-tool`)],rl);var il=class extends x{constructor(...e){super(...e),this.drawingContext=R,this.options=[{size:9,selectionWidth:17,width:11,height:10,path:`M5,1h1v2h2V1h1v4h1V4h1v2H9V5H6v1h1V5h1v1h1v1h2v1h-1v1H9v1H8V8h1V7H7v1H6v1h1v1H6V9H4v1H3V9h1V8H3V7h2V6H4v1H3V5h2V4h1V3H5v1H4v1H3V4h1V3H3V2h1v1h1V1z`},{size:17,selectionWidth:22,width:18,height:16,path:`M8,0h1v1h1V0h3v1h-3v1h1v1h1V2h1v2h1V3h1V1h1v1h-1v2h-1v1h3V3h1v2h-1v2h-1v1h1v1h-3V7h1V6h-1V5h-2v1h1v3h1v7h-4v-2h1v2h1v-1h1v1h1v-3h-1v-1h1v-1h-2V7H9v1h2V7h1v2h-1v1h1v1h-1v1H9v-2H7v1H6v1h1v2h2v1H7v-1H6v-2H5v1H3v1H2v-1h1v-1h1v-1H3v-1h2v1h1v-1H5V9H4V8h1v1h3V8H6V7H3v1H2V7h1V6h3V4H4V3h1V2h1v2h1v3h1V4h1V3h1v2h1V3h-1V2H9V1H8V0z`},{size:25,selectionWidth:24,width:24,height:24,path:`M14,0v1h-1V0v2h1v2h3v1h2V4h3v1h-1V4h-1v1h-1v2h1v1h2V7h1v1h-2v1h1v1h-1V9h-1v1h-1V9h1V8h-2V6h-1v1h-2v2h-2V8h-1v2h2V9h2V7h1v1h1v1h-1v2h7v1h-1v-1h-2v1h1v2h1v1h-1v-2h-1v-1h-1v-1h-1v1h-1v1h-1v1h1v1h2v2h4v1h-2v4h-1v-2h-6v-2h1v1h-1v1h3v-1h1v1h2v1h1v-3h1v-1h-5v-1h1v-1h-3v-3h-1v2h-1v1h1v1h-2v3h1v1h-1v1h1v1h-1v-1h-2v-1h1v1h1v-2h-2v-1H9v1H8v1h1v1h1v1H8v-1H3v-2H2v-4h1v1H2v2h1v2h1v1h2v-2H4v-2h1v-2h1v-1H5v-1h1v1h1v-1h1v-1h3v1h1v1H9v-1H8v1H7v1H6v2H5v1h1v1h2v-1h1v-1H8v-1h1v-1H8v-1h1v1h3v1H9v1h2v1h1v-2h1v-1h-1v-1h1v-2h1v-1h-1v1h-2v-1H9v-1H8v1H5v1H2v1H1v-1h1v-1h1v1h1V9H0V8h1v1h2V5h3V3H4V2h4v1H7v3H4v2h1v2h3V8H7V7H6v1H5V6h2v1h1v1h1v2h1V9h1V7H9V6H7V5h2V4h1V2H9V1h2v3h2V0H14z`}]}static get styles(){return o`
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
    `}render(){let{airbrushSize:e}=this.drawingContext;return g`
      <ul>
        ${this.options.map(({size:t,selectionWidth:n,width:r,height:i,path:a})=>g`
            <li
              class="${e===t?`selected`:``}"
              style="${X({width:`${n}px`})}"
              @click="${()=>this.setSize(t)}"
            >
              <svg
                style="${X({width:`${r}px`,height:`${i}px`})}"
              >
                <path d="${a}"></path>
              </svg>
            </li>
          `)}
      </ul>
    `}setSize(e){this.drawingContext.airbrushSize=e,j(this)}};E([C({type:Object})],il.prototype,`drawingContext`,void 0),il=E([S(`paint-tool-airbrush`)],il);var al=class extends x{static get styles(){return o`
      :host {
        background-color: var(--button-face);
        padding-right: 1px;
      }
    `}render(){return g`<slot></slot>`}};al=E([S(`paint-tool-bar`)],al);var ol=class extends x{constructor(...e){super(...e),this.drawingContext=R}static get styles(){return o`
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
    `}render(){return g`
      ${Ri.map(e=>g` <paint-tool
            .tool=${e}
            title="${e.tooltip}"
            class="${this.drawingContext?.tool===e?`active`:``} ${e.instance?``:`unavailable`}"
            @click="${()=>this.selectTool(e)}"
          ></paint-tool>`)}
      <paint-inset-container>
        ${this.getToolHtml(this.drawingContext.tool)}
      </paint-inset-container>
    `}selectTool(e){(e!==ji||this.drawingContext.magnifierSize===1)&&(this.drawingContext.text.active=!1,L(this.drawingContext),zi(this.drawingContext.tool)&&(this.drawingContext.previousEditingTool=this.drawingContext.tool),this.drawingContext.tool===e&&[Ei,Di].includes(e)?this.drawingContext.tool=this.drawingContext.previousEditingTool:this.drawingContext.tool=e,j(this))}getToolHtml(e){return Ei===e?g` <paint-tool-color-preview
        .drawingContext="${this.drawingContext}"
      ></paint-tool-color-preview>`:[Mi,Ni].includes(e)?g` <paint-tool-line-width
        .drawingContext="${this.drawingContext}"
      ></paint-tool-line-width>`:[Pi,Ii,Fi,Li].includes(e)?g` <paint-tool-fill-style
        .drawingContext="${this.drawingContext}"
      ></paint-tool-fill-style>`:[Si,Ci,ji].includes(e)?g` <paint-tool-draw-opaque
        .drawingContext="${this.drawingContext}"
      ></paint-tool-draw-opaque>`:wi===e?g` <paint-tool-eraser-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-eraser-size>`:ki===e?g` <paint-tool-brush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-brush>`:Ai===e?g` <paint-tool-airbrush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-airbrush>`:Di===e?g` <paint-tool-magnifier-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-magnifier-size>`:``}};E([C()],ol.prototype,`drawingContext`,void 0),E([C({attribute:!1})],ol.prototype,`tool`,void 0),ol=E([S(`paint-tool-box`)],ol);var sl=class extends x{constructor(...e){super(...e),this.drawingContext=R,this.brushConfigs=[{type:`circle`,sizes:[{value:7,path:`M3,0h3v1h1v1h1v3H7v1H6v1H3V6H2V5H1V2h1V1h1z`},{value:4,path:`M3,2h2v1h1v2H5v1H3V5H2V3h1z`},{value:1,path:`M4,3h1v1h-1z`}]},{type:`square`,sizes:[{value:8,path:`M0,0H8V8H0z`},{value:5,path:`M2,1H7V6H2z`},{value:2,path:`M3,3H5V5H3z`}]},{type:`forward-diagonal`,sizes:[{value:8,path:`M8,0H7v1H6v1H5v1H4v1H3v1H2v1H1v1H0v1h1V7h1V6h1V5h1V4h1V3h1V2h1V1h1V0z`},{value:5,path:`M7,1H6v1H5v1H4v1H3v1H2v1h1V5h1V4h1V3h1V2h1z`},{value:2,path:`M3,5H4V4H5V3H4V4H3z`}]},{type:`backward-diagonal`,sizes:[{value:8,path:`M0,0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H7V7H6V6H5V5H4V4H3V3H2V2H1V1H0V0z`},{value:5,path:`M2,1h1v1h1v1h1v1h1v1h1v1H6V5H5V4H4V3H3V2H2z`},{value:2,path:`M3,3h1v1h1v1H4V4H3z`}]}]}static get styles(){return o`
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
    `}render(){return g`${this.brushConfigs.map(({type:e,sizes:t})=>t.map(({value:t,path:n})=>g`<div
            @click=${()=>this.onSelect(e,t)}
            class="${this.drawingContext.brush.size===t&&this.drawingContext.brush.type===e?`selected`:``}"
          ><svg viewBox="0 0 8 8"><path d="${n}"></svg>
          <div class="selection"></div>
        </div>`))}`}onSelect(e,t){this.drawingContext.brush.type=e,this.drawingContext.brush.size=t,j(this)}};E([C()],sl.prototype,`drawingContext`,void 0),sl=E([S(`paint-tool-brush`)],sl);var cl=class extends x{constructor(...e){super(...e),this.drawingContext=R}static get styles(){return o`
      :host {
        display: block;
      }
    `}render(){this.style.backgroundColor=this.drawingContext?.previewColor??`transparent`}};E([C()],cl.prototype,`drawingContext`,void 0),cl=E([S(`paint-tool-color-preview`)],cl);var ll=class extends x{constructor(...e){super(...e),this.drawingContext=R}static get styles(){return o`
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
    `}render(){return g`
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
    `}getClasses(e){return[...e===this.drawingContext.drawOpaque?[`selected`]:[],...e?[`opaque`]:[`transparent`]].join(` `)}selectValue(e){this.drawingContext.drawOpaque=e,j(this)}};E([C()],ll.prototype,`drawingContext`,void 0),ll=E([S(`paint-tool-draw-opaque`)],ll);var ul=class extends x{constructor(...e){super(...e),this.drawingContext=R,this.eraserSizes=[4,6,8,10]}static get styles(){return o`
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
    `}render(){return g`
      <ul>
        ${this.eraserSizes.map(e=>g`
            <li
              class="${e===this.drawingContext.eraserSize?`selected`:``}"
              @click="${()=>this.selectSize(e)}"
            >
              <div class="selection-wrapper">
                <div
                  class="size"
                  style="${X(this.getStyle(e))}"
                ></div>
              </div>
            </li>
          `)}
      </ul>
    `}getStyle(e){return{width:`${e}px`,height:`${e}px`}}selectSize(e){this.drawingContext.eraserSize=e,j(this)}};E([C()],ul.prototype,`drawingContext`,void 0),ul=E([S(`paint-tool-eraser-size`)],ul);var dl=class extends x{constructor(...e){super(...e),this.drawingContext=R,this.fillStyles=[{stroke:!0,fill:!1},{stroke:!0,fill:!0},{stroke:!1,fill:!0}]}static get styles(){return o`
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
    `}render(){return g`
      <ul>
        ${this.fillStyles.map(e=>g`
            <li
              class="${this.isSelected(e)?`selected`:``}"
              @click="${()=>this.onSelect(e)}"
            >
              <div class="item ${this.getClasses(e)}"></div>
            </li>
          `)}
      </ul>
    `}isSelected({stroke:e,fill:t}){return e===this.drawingContext.fillStyle.stroke&&t===this.drawingContext.fillStyle.fill}getClasses({stroke:e,fill:t}){return[...e?[`stroke`]:[],...t?[`fill`]:[]].join(` `)}onSelect(e){this.drawingContext.fillStyle=e,j(this)}};E([C()],dl.prototype,`drawingContext`,void 0),dl=E([S(`paint-tool-fill-style`)],dl);var fl=class extends x{constructor(...e){super(...e),this.drawingContext=R,this.lineWidths=[1,2,3,4,5]}static get styles(){return o`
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
    `}render(){return g`
      <ul>
        ${this.lineWidths.map(e=>g` <li
              @click="${()=>this.onUpdateWidth(e)}"
              class="${this.drawingContext.lineWidth===e?`selected`:``}"
            >
              <div style="${X({height:`${e}px`})}"></div>
            </li>`)}
      </ul>
    `}onUpdateWidth(e){this.drawingContext.lineWidth=e,j(this)}};E([C()],fl.prototype,`drawingContext`,void 0),fl=E([S(`paint-tool-line-width`)],fl);var pl=class extends x{constructor(...e){super(...e),this.drawingContext=R,this.selectedMagnifierSize=0,this.selections=[{path:`M3,0H4V9H3V2H1V1H3zM7,3V5H8V7H7V9H8V7h2V9h1V7H10V5h1V3H10V5H8V3zM19,5h1V6H19z`,magnifierSize:1},{path:`M0,1H1V0H4V1H5V4H4V5H3V6H2V7H1V8H5V9H0V7H1V6H2V5H3V4H4V1H1V2H0zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zM18,4h2V6H18z`,magnifierSize:2},{path:`M1,0h3v1h1v1H4V1H1v3h3v1h1v3H4v1H1V8h3V5H1v3H0V1h1zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zM16,2h6V8H16z`,magnifierSize:6},{path:`M1,0h3v1h1v3H4v1h1v3H4v1H1V8h3V5H1v3H0V5h1V4h3V1H1v3H0V1h1zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zm9-2h8V9H15z`,magnifierSize:8}]}static get styles(){return o`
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
    `}connectedCallback(){super.connectedCallback(),this.selectedMagnifierSize=this.drawingContext.magnifierSize}render(){return g` <ul>
      ${this.selections.map(e=>g`<li
            @mousedown="${()=>this.onUpdateMagnifierSize(e.magnifierSize)}"
            class="${this.selectedMagnifierSize===e.magnifierSize?`selected`:``}"
          >
            <svg viewBox="0 0 23 9"><path d="${e.path}" /></svg>
          </li>`)}
    </ul>`}onUpdateMagnifierSize(e){_i(this.drawingContext,e),this.drawingContext.tool=this.drawingContext.previousEditingTool,j(this)}};E([C()],pl.prototype,`drawingContext`,void 0),pl=E([S(`paint-tool-magnifier-size`)],pl),document.querySelector(`paint-app`)?.addEventListener(`titlechange`,e=>document.title=`${e.detail.title} - Paint`),`serviceWorker`in navigator&&window.addEventListener(`load`,()=>navigator.serviceWorker.register(`/sw.js`));