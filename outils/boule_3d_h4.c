// Test H4 : boule isolée 3D de masses + et − en expansion (« Big Bang » newtonien), sommation directe.
// Question : la formation de grumeaux change-t-elle l'expansion moyenne des masses positives ?
// usage : ball N mu soft pert seed   -> imprime t, R+ (rayon médian des m+), R− , prédiction homogène R+
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
static double rnd(void){ return rand()/(RAND_MAX+1.0); }
static int cmp(const void*a,const void*b){ double x=*(double*)a,y=*(double*)b; return x<y?-1:x>y; }
int main(int argc,char**argv){
  int N=atoi(argv[1]); double mu=atof(argv[2]), soft=atof(argv[3]), pert=atof(argv[4]); srand(atoi(argv[5]));
  int n=2*N; float *x=malloc(3*n*sizeof(float)),*v=malloc(3*n*sizeof(float)),*a=malloc(3*n*sizeof(float)); double *rr=malloc(N*sizeof(double));
  double mp=1.0/N, mn=mu/N, H0=1.2;            // G=1, masse + totale = 1, rayon initial 1
  for(int i=0;i<n;i++){ double r,th,ph; r=cbrt(rnd()); th=acos(2*rnd()-1); ph=2*M_PI*rnd();
    x[3*i]=r*sin(th)*cos(ph); x[3*i+1]=r*sin(th)*sin(ph); x[3*i+2]=r*cos(th);
    for(int k=0;k<3;k++){ v[3*i+k]=H0*x[3*i+k]; x[3*i+k]+=pert*(rnd()-0.5); } }
  double dt=0.002, t=0, s2=soft*soft; int steps=1500;
  // prédiction homogène pour une coquille m+ de rayon médian : R'' = -G (M+ - M-) f / R², f = fraction de masse intérieure (0.5 au rayon médian)
  double Rp=cbrt(0.5), Vp=H0*Rp;
  for(int s=0;s<=steps;s++){
    #pragma omp parallel for schedule(static)
    for(int i=0;i<n;i++){ float ax=0,ay=0,az=0; int si=i<N;
      for(int j=0;j<n;j++){ if(i==j) continue; float dx=x[3*j]-x[3*i],dy=x[3*j+1]-x[3*i+1],dz=x[3*j+2]-x[3*i+2];
        float r2=dx*dx+dy*dy+dz*dz+s2, w=((j<N)?mp:mn)/(r2*sqrtf(r2)); if((j<N)!=si) w=-w; ax+=w*dx; ay+=w*dy; az+=w*dz; }
      a[3*i]=ax; a[3*i+1]=ay; a[3*i+2]=az; }
    if(s%150==0){ double out[2];
      for(int p=0;p<2;p++){ for(int i=0;i<N;i++){ int k=p*N+i; rr[i]=sqrt(x[3*k]*x[3*k]+x[3*k+1]*x[3*k+1]+x[3*k+2]*x[3*k+2]); } qsort(rr,N,sizeof(double),cmp); out[p]=rr[N/2]; }
      // indice de grumeaux : fraction de m+ dont le plus proche voisin est m+ (0.5 = mêlé)
      int same=0; for(int i=0;i<N;i+=4){ float best=1e30; int bj=0; for(int j=0;j<n;j++){ if(j==i)continue; float dx=x[3*j]-x[3*i],dy=x[3*j+1]-x[3*i+1],dz=x[3*j+2]-x[3*i+2],r2=dx*dx+dy*dy+dz*dz; if(r2<best){best=r2;bj=j;} } same+=bj<N; }
      printf("%.2f %.4f %.4f %.4f %.2f\n",t,out[0],out[1],Rp,same/(N/4.0)); }
    for(int i=0;i<3*n;i++){ v[i]+=a[i]*dt; x[i]+=v[i]*dt; }
    Vp+=-(1.0-mu)*0.5/(Rp*Rp)*dt; Rp+=Vp*dt; t+=dt; }
  return 0; }
