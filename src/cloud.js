import { validateStore } from './validation.js';
let auth, db, storage, sdk, storeRef, owner = false, revision = 0, connected = false;
export function friendlyError(error) {
  const code = error?.code || '';
  if (/auth\/(invalid|wrong|user-not-found)/.test(code)) return 'Sign-in failed. Check your owner email and password.';
  if (code.includes('too-many')) return 'Too many attempts. Please try again later.';
  if (code.includes('permission-denied') || code.includes('unauthorized')) return 'Owner access was denied. Check the account permissions and Firebase rules.';
  if (code.includes('network') || code.includes('unavailable')) return 'Cannot reach Firebase. Check your connection and try again.';
  return error?.message || 'The update could not be saved. Please try again.';
}
export const cloud = {
  isOwner: () => owner,
  isConnected: () => connected,
  async initialize(onState) {
    const response = await fetch(`${import.meta.env.BASE_URL}firebase-config.json`, {cache:'no-store'});
    if (!response.ok) throw new Error('Store connection settings are unavailable.');
    const config = await response.json();
    if (!config.apiKey || !config.projectId || !config.authDomain) return false;
    const [appSDK,authSDK,firestoreSDK,storageSDK] = await Promise.all([import('firebase/app'),import('firebase/auth'),import('firebase/firestore'),import('firebase/storage')]);
    sdk = {...authSDK,...firestoreSDK,...storageSDK};
    const app = appSDK.initializeApp(config);
    auth = sdk.getAuth(app); db = sdk.getFirestore(app); storage = sdk.getStorage(app);
    storeRef = sdk.doc(db,'numnum_store','main_state');
    await auth.authStateReady();
    const update = async user => {
      owner = false;
      try { owner = !!user && (await sdk.getIdTokenResult(user)).claims.admin === true; } catch { /* fail closed */ }
      onState?.(owner);
    };
    await update(auth.currentUser);
    sdk.onAuthStateChanged(auth, update);
    connected = true;
    return true;
  },
  async login(email,password) {
    if (!connected) throw new Error('Owner sign-in is awaiting the store’s Firebase connection. Please contact the store directly for product enquiries.');
    await sdk.signInWithEmailAndPassword(auth,email,password);
    owner = (await sdk.getIdTokenResult(auth.currentUser,true)).claims.admin === true;
    if (!owner) { await sdk.signOut(auth); throw new Error('This account does not have owner access.'); }
  },
  async logout() { owner = false; if (auth) await sdk.signOut(auth); },
  async load() {
    if (!connected) return null;
    const snapshot = await sdk.getDocFromServer(storeRef);
    if (!snapshot.exists()) { revision = 0; return null; }
    const data = snapshot.data();
    validateStore(data); revision = data.revision || 0;
    return { products:data.products, settings:data.settings };
  },
  async save(state) {
    if (!connected || !owner) throw new Error('Sign in with a configured Firebase owner account to publish changes.');
    validateStore(state);
    // Upload media to Storage so the catalogue stays below Firestore's document size limit.
    const upload = async value => {
      if (!value?.startsWith('data:')) return value || '';
      const ref = sdk.ref(storage, `store-images/${crypto.randomUUID()}.webp`);
      await sdk.uploadString(ref,value,'data_url',{contentType:'image/webp',cacheControl:'public,max-age=31536000,immutable'});
      return sdk.getDownloadURL(ref);
    };
    const next = structuredClone(state);
    for (const p of next.products) p.customImage = await upload(p.customImage);
    for (const key of ['logo','hero','about']) next.settings.images[key] = await upload(next.settings.images[key]);
    if (new TextEncoder().encode(JSON.stringify(next)).length > 750000) throw new Error('Catalogue is too large. Reduce the number of products or text length.');
    await sdk.runTransaction(db, async transaction => {
      const current = await transaction.get(storeRef);
      if ((current.data()?.revision || 0) !== revision) throw new Error('Another owner session changed the catalogue. Refresh the catalogue before trying again.');
      transaction.set(storeRef,{...next,revision:revision + 1,updatedAt:sdk.serverTimestamp()});
    });
    revision += 1;
    return next;
  }
};
